-- F3: queue every file a document could have left behind.
--
-- 0008 queued only the original upload when a document was refused or
-- interrupted, and nothing when it finished. Two gaps follow from that:
--   * a finished document's original stayed in the incoming bucket if the
--     server's direct delete failed;
--   * a rebuilt file saved just before a failure was never queued, and the
--     row is deleted a day later, so the purge at closing can't find it.
-- Every file must be gone within 72 hours of the request closing, so each
-- path below queues the files it might own. Removing a file that was never
-- written is harmless: the sweep treats it as done.

create or replace function public.complete_family_document(p_id uuid, p_mime text, p_bytes integer, p_pages integer)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  if v_doc.status <> 'checking' then
    raise exception 'not-checking';
  end if;
  if p_mime not in ('application/pdf', 'image/jpeg') then
    raise exception 'not-supported';
  end if;
  update public.family_documents
     set status = 'ready', mime = p_mime, bytes = p_bytes, pages = p_pages, ready_at = now()
   where id = p_id;
  insert into public.family_case_events (case_id, kind, document_action, document_label, actor_id)
  values (v_doc.case_id, 'document', 'added', v_doc.label, v_doc.uploaded_by);
  -- The original isn't needed once the rebuilt file is ready.
  insert into private.storage_deletions (bucket, path)
  values ('family-uploads-incoming', v_doc.case_id || '/' || v_doc.id);
end $$;

create or replace function public.reject_family_document(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  update public.family_documents set status = 'rejected', reject_reason = p_reason where id = p_id;
  perform private.queue_family_document_files(v_doc.case_id, v_doc.id);
end $$;

create or replace function public.sweep_stale_family_documents() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_doc record;
  n integer := 0;
begin
  for v_doc in
    update public.family_documents
       set status = 'rejected', reject_reason = 'interrupted'
     where status in ('waiting', 'checking') and created_at < now() - interval '1 hour'
    returning case_id, id
  loop
    perform private.queue_family_document_files(v_doc.case_id, v_doc.id);
    n := n + 1;
  end loop;
  delete from public.family_documents where status = 'rejected' and created_at < now() - interval '24 hours';
  return n;
end $$;

-- create or replace keeps the grants from 0008: service_role only.
