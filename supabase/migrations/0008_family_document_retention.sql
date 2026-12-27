-- F3: what only the server (service role) may do, and deletion on schedule.
--
-- The rebuild, the hourly sweep and the deletion queue are called by server
-- code with the service role key, after a function in 0007 has already said
-- yes as the signed-in person. Signed-in users can't call any of these.
--
-- Files must be gone within 72 hours of a request closing: the purge window
-- drops from 71 to 70 hours, and the Vercel sweep runs 30 minutes after it
-- (23 and 53 minutes past the hour).

-- 1. The rebuild finishes or fails ---------------------------------------------------------

create function public.complete_family_document(p_id uuid, p_mime text, p_bytes integer, p_pages integer)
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
end $$;

create function public.reject_family_document(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  update public.family_documents set status = 'rejected', reject_reason = p_reason where id = p_id;
  insert into private.storage_deletions (bucket, path)
  values ('family-uploads-incoming', v_doc.case_id || '/' || v_doc.id);
end $$;

-- 2. The deletion queue ----------------------------------------------------------------------

create function public.family_document_deletions(p_limit integer)
returns table (id bigint, bucket text, path text)
language sql stable security definer set search_path = '' as $$
  select d.id, d.bucket, d.path from private.storage_deletions d order by d.id limit greatest(p_limit, 0);
$$;

create function public.family_document_deletions_done(p_ids bigint[]) returns void
language sql security definer set search_path = '' as $$
  delete from private.storage_deletions where id = any(p_ids);
$$;

-- 3. Uploads that never finished, and refusals nobody needs to see any more ------------------

create function public.sweep_stale_family_documents() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  with stale as (
    update public.family_documents
       set status = 'rejected', reject_reason = 'interrupted'
     where status in ('waiting', 'checking') and created_at < now() - interval '1 hour'
    returning case_id, id
  )
  insert into private.storage_deletions (bucket, path)
  select 'family-uploads-incoming', case_id || '/' || id from stale;
  get diagnostics n = row_count;
  delete from public.family_documents where status = 'rejected' and created_at < now() - interval '24 hours';
  return n;
end $$;

revoke all on function public.complete_family_document(uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.reject_family_document(uuid, text) from public, anon, authenticated;
revoke all on function public.family_document_deletions(integer) from public, anon, authenticated;
revoke all on function public.family_document_deletions_done(bigint[]) from public, anon, authenticated;
revoke all on function public.sweep_stale_family_documents() from public, anon, authenticated;
grant execute on function public.complete_family_document(uuid, text, integer, integer) to service_role;
grant execute on function public.reject_family_document(uuid, text) to service_role;
grant execute on function public.family_document_deletions(integer) to service_role;
grant execute on function public.family_document_deletions_done(bigint[]) to service_role;
grant execute on function public.sweep_stale_family_documents() to service_role;

-- 4. The purge (as in 0006) also queues each request's files -------------------------------

create or replace function private.purge_closed_family_cases(p_keep interval) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  if p_keep < interval '1 day' then
    raise exception 'retention period under 1 day: %', p_keep;
  end if;
  insert into private.family_case_records (reference, opened_at, closed_at, consent, consent_changed_at)
  select c.reference, c.created_at, c.closed_at, c.consent,
         (select max(e.created_at) from public.family_case_events e
           where e.case_id = c.id and e.kind = 'consent')
    from public.family_cases c
   where c.closed_at is not null and c.closed_at < now() - p_keep
  on conflict (reference) do nothing;
  perform private.queue_family_document_files(d.case_id, d.id)
     from public.family_documents d
     join public.family_cases c on c.id = d.case_id
    where c.closed_at is not null and c.closed_at < now() - p_keep;
  delete from public.family_cases where closed_at is not null and closed_at < now() - p_keep;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function private.purge_closed_family_cases(interval) from public, anon, authenticated;

-- 5. Withdrawal (as in 0005) also takes the member's own documents -------------------------

create or replace function public.withdraw_family_consent(p_case_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
  v_gated boolean;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  select * into v_case from public.family_cases where id = p_case_id for update;
  if not found or v_case.member_id is distinct from v_uid then
    raise exception 'not-found';
  end if;
  if v_case.closed_at is not null then
    raise exception 'case-closed';
  end if;
  if v_case.consent <> 'confirmed' then
    raise exception 'not-confirmed';
  end if;

  -- They lose access, so they couldn't delete their documents afterwards.
  perform private.queue_family_document_files(d.case_id, d.id)
     from public.family_documents d
    where d.case_id = p_case_id and d.uploader_kind = 'member';
  delete from public.family_documents where case_id = p_case_id and uploader_kind = 'member';

  v_gated := v_case.status in ('documentation-preparation', 'referred-to-authority', 'awaiting-official-decision');
  update public.family_cases
     set consent = 'withdrawn',
         member_id = null,
         status = case when v_gated then 'initial-review' else status end,
         updated_at = now()
   where id = p_case_id;
  insert into public.family_case_events (case_id, kind, consent, actor_id)
  values (p_case_id, 'consent', 'withdrawn', v_uid);
  if v_gated then
    insert into public.family_case_events (case_id, kind, status, actor_id)
    values (p_case_id, 'status', 'initial-review', v_uid);
  end if;
  return v_case.reference;
end $$;
revoke all on function public.withdraw_family_consent(uuid) from public, anon;
grant execute on function public.withdraw_family_consent(uuid) to authenticated;

-- 6. Same job name, so this replaces the 0006 schedule ---------------------------------------

select cron.schedule(
  'family-case-retention',
  '23 * * * *',
  $$select private.purge_closed_family_cases(interval '70 hours'); select private.purge_family_case_records(interval '30 days')$$
);
