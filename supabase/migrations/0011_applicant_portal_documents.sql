-- Applicant portal: supporting documents.
--
-- The same design as the family documents in 0007 to 0009: a function called
-- as the signed-in person decides who may add, open or delete a file, and only
-- then does server code with the service role key touch storage. Every upload is
-- redrawn into a clean copy and the original is deleted.

-- 1. Documents --------------------------------------------------------------------------------

create table public.case_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  uploaded_by uuid references auth.users (id) on delete set null,
  -- What it is, in the applicant's words. The file's own name is never kept.
  label text not null check (char_length(label) between 1 and 80),
  -- Whose paper it is. A service member's own records need their authorization.
  about text not null check (about in ('applicant', 'service-member')),
  status text not null default 'waiting' check (status in ('waiting', 'checking', 'ready', 'rejected')),
  reject_reason text check (reject_reason is null or reject_reason in
    ('not-supported', 'too-large', 'too-many-pages', 'password', 'unreadable', 'interrupted')),
  mime text check (mime is null or mime in ('application/pdf', 'image/jpeg', 'image/png')),
  bytes integer,
  pages integer,
  created_at timestamptz not null default now(),
  ready_at timestamptz,
  constraint case_documents_no_identifiers check (not private.has_identifier(label))
);
create index case_documents_case_idx on public.case_documents (case_id, created_at);
create index case_documents_uploader_idx on public.case_documents (uploaded_by, created_at);

alter table public.case_documents enable row level security;
grant select on public.case_documents to authenticated;
create policy case_documents_read on public.case_documents for select to authenticated
  using (exists (select 1 from public.cases c where c.id = case_id));

-- 2. Storage: private buckets, no policies for signed-in people --------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('case-uploads-incoming', 'case-uploads-incoming', false, 10485760,
   array['application/pdf', 'image/jpeg', 'image/png']),
  ('case-documents', 'case-documents', false, 26214400, array['application/pdf', 'image/jpeg'])
on conflict (id) do nothing;

-- The same queue the family documents use; one hourly sweep empties it.
alter table private.storage_deletions drop constraint storage_deletions_bucket_check;
alter table private.storage_deletions add constraint storage_deletions_bucket_check check (bucket in
  ('family-uploads-incoming', 'family-documents', 'case-uploads-incoming', 'case-documents'));

create function private.queue_case_document_files(p_case_id uuid, p_id uuid) returns void
language sql security definer set search_path = '' as $$
  insert into private.storage_deletions (bucket, path) values
    ('case-uploads-incoming', p_case_id || '/' || p_id),
    ('case-documents', p_case_id || '/' || p_id || '.pdf'),
    ('case-documents', p_case_id || '/' || p_id || '.jpg');
$$;

-- When a service member withdraws, their records go. The applicant's own papers stay.
create function private.remove_member_documents(p_case_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.queue_case_document_files(d.case_id, d.id)
     from public.case_documents d where d.case_id = p_case_id and d.about = 'service-member';
  delete from public.case_documents where case_id = p_case_id and about = 'service-member';
end $$;

-- 3. For applicants and administrators -----------------------------------------------------------

create function public.begin_case_document(p_case_id uuid, p_label text, p_about text, p_mime text, p_bytes integer)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.cases;
  v_id uuid;
begin
  select * into v_case from public.cases where id = p_case_id for update;
  if v_uid is null or not found or v_case.applicant_id is distinct from v_uid then
    raise exception 'not-found';
  end if;
  if v_case.status = 'closed' then
    raise exception 'case-closed';
  end if;
  if p_about = 'service-member' and v_case.authorization_state not in ('not-needed', 'confirmed') then
    raise exception 'authorization-required';
  end if;
  if p_mime is null or p_mime not in ('application/pdf', 'image/jpeg', 'image/png') then
    raise exception 'not-supported';
  end if;
  if p_bytes is null or p_bytes < 1 or p_bytes > 10485760 then
    raise exception 'too-large';
  end if;
  if (select count(*) from public.case_documents where case_id = p_case_id and status <> 'rejected') >= 15 then
    raise exception 'too-many-documents';
  end if;
  if (select count(*) from public.case_documents
       where uploaded_by = v_uid and created_at > now() - interval '1 day') >= 20 then
    raise exception 'too-many-uploads';
  end if;
  insert into public.case_documents (case_id, uploaded_by, label, about, mime, bytes)
  values (p_case_id, v_uid, btrim(coalesce(p_label, '')), p_about, p_mime, p_bytes)
  returning id into v_id;
  return v_id;
end $$;

-- The uploader starts the check, once.
create function public.start_case_document_check(p_id uuid) returns table (case_id uuid, mime text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_doc public.case_documents;
begin
  select * into v_doc from public.case_documents d where d.id = p_id for update;
  if not found or v_doc.uploaded_by is distinct from auth.uid()
     or private.case_access(v_doc.case_id) is distinct from 'applicant' then
    raise exception 'not-found';
  end if;
  if v_doc.status <> 'waiting' then
    raise exception 'not-waiting';
  end if;
  update public.case_documents d set status = 'checking' where d.id = p_id;
  return query select v_doc.case_id, v_doc.mime;
end $$;

-- Returns the stored path. An administrator opening a document is recorded.
create function public.open_case_document(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.case_documents;
  v_access text;
begin
  select * into v_doc from public.case_documents where id = p_id;
  v_access := private.case_access(v_doc.case_id);
  if v_access is null or v_doc.status <> 'ready' then
    raise exception 'not-found';
  end if;
  if v_access = 'admin' then
    perform private.audit('document-opened', 'admin', v_doc.case_id, null, v_doc.label);
  end if;
  return v_doc.case_id || '/' || v_doc.id || case when v_doc.mime = 'application/pdf' then '.pdf' else '.jpg' end;
end $$;

-- The applicant takes back something they added. Returns the case it was on.
create function public.delete_case_document(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.case_documents;
begin
  select * into v_doc from public.case_documents where id = p_id for update;
  if not found or v_doc.uploaded_by is distinct from auth.uid()
     or private.case_access(v_doc.case_id) is distinct from 'applicant' then
    raise exception 'not-found';
  end if;
  perform private.queue_case_document_files(v_doc.case_id, v_doc.id);
  delete from public.case_documents where id = p_id;
  perform private.audit('document-deleted', 'applicant', v_doc.case_id, null, v_doc.label);
  return v_doc.case_id;
end $$;

-- An administrator removes something that shouldn't be there, and says why.
create function public.remove_case_document(p_id uuid, p_reason text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.case_documents;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  select * into v_doc from public.case_documents where id = p_id for update;
  if not found or private.case_access(v_doc.case_id) is distinct from 'admin' then
    raise exception 'not-found';
  end if;
  if char_length(v_reason) not between 3 and 100 or private.has_identifier(v_reason) then
    raise exception 'reason-required';
  end if;
  perform private.queue_case_document_files(v_doc.case_id, v_doc.id);
  delete from public.case_documents where id = p_id;
  perform private.notify_applicant('document-removed', v_doc.case_id, v_reason);
  perform private.audit('document-removed', 'admin', v_doc.case_id, null, v_doc.label || ': ' || v_reason);
  return v_doc.case_id;
end $$;

-- 4. Server only: the check finishes or fails ------------------------------------------------------

create function public.complete_case_document(p_id uuid, p_mime text, p_bytes integer, p_pages integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.case_documents;
begin
  select * into v_doc from public.case_documents where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  if v_doc.status <> 'checking' then
    raise exception 'not-checking';
  end if;
  if p_mime not in ('application/pdf', 'image/jpeg') then
    raise exception 'not-supported';
  end if;
  update public.case_documents
     set status = 'ready', mime = p_mime, bytes = p_bytes, pages = p_pages, ready_at = now()
   where id = p_id;
  update public.cases set latest_kind = 'document', latest_at = now() where id = v_doc.case_id;
  insert into private.storage_deletions (bucket, path)
  values ('case-uploads-incoming', v_doc.case_id || '/' || v_doc.id);
  perform private.notify_admins('document', v_doc.case_id, v_doc.label, v_doc.uploaded_by);
  insert into public.audit_logs (actor_id, actor_kind, actor_name, action, case_id, reference, detail)
  select v_doc.uploaded_by, 'applicant', private.portal_name(v_doc.uploaded_by), 'document-added',
         c.id, c.reference, v_doc.label from public.cases c where c.id = v_doc.case_id;
end $$;

create function public.reject_case_document(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.case_documents;
begin
  select * into v_doc from public.case_documents where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  update public.case_documents set status = 'rejected', reject_reason = p_reason where id = p_id;
  perform private.queue_case_document_files(v_doc.case_id, v_doc.id);
end $$;

create function public.sweep_stale_case_documents() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_doc record;
  n integer := 0;
begin
  for v_doc in
    update public.case_documents set status = 'rejected', reject_reason = 'interrupted'
     where status in ('waiting', 'checking') and created_at < now() - interval '1 hour'
    returning case_id, id
  loop
    perform private.queue_case_document_files(v_doc.case_id, v_doc.id);
    n := n + 1;
  end loop;
  delete from public.case_documents where status = 'rejected' and created_at < now() - interval '24 hours';
  return n;
end $$;

-- 5. Erasing one person's records on request. SQL only ------------------------------------------------

-- Queues their files for deletion, then removes their cases, applications and
-- account. Nothing in the app calls this.
create function private.erase_applicant(p_user uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  if exists (select 1 from public.profiles where id = p_user and role <> 'applicant') then
    raise exception 'staff account: change the role to applicant first';
  end if;
  perform private.queue_case_document_files(d.case_id, d.id)
     from public.case_documents d join public.cases c on c.id = d.case_id where c.applicant_id = p_user;
  update public.audit_logs set actor_name = null, detail = null
   where actor_id = p_user or subject_id = p_user
      or case_id in (select id from public.cases where applicant_id = p_user);
  delete from public.notifications where subject_id = p_user;
  delete from public.cases where applicant_id = p_user;
  get diagnostics n = row_count;
  delete from public.applications where applicant_id = p_user;
  delete from public.service_member_profiles where applicant_id = p_user;
  delete from auth.users where id = p_user;
  return n;
end $$;

-- 6. Who may call what ------------------------------------------------------------------------------------

revoke all on all functions in schema private from public, anon, authenticated;
-- Row level security calls these as the signed-in person.
grant execute on function private.is_staff() to authenticated;
grant execute on function private.family_access(uuid) to authenticated;
grant execute on function private.my_role() to authenticated;
grant execute on function private.case_access(uuid) to authenticated;

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname as name
      from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname in
       ('update_my_profile', 'update_my_display_name', 'record_account_event', 'submit_application',
        'send_case_message', 'mark_case_read', 'mark_notifications_read', 'set_case_status', 'assign_case',
        'set_case_next_steps', 'add_case_note', 'set_case_request_done', 'record_admin_view',
        'request_case_authorization', 'mark_authorization_emailed', 'record_case_authorization',
        'authorization_details', 'answer_case_authorization', 'my_unread', 'list_conversations', 'list_cases',
        'list_applicants', 'case_applicant_email', 'begin_case_document', 'start_case_document_check',
        'open_case_document', 'delete_case_document', 'remove_case_document', 'complete_case_document',
        'reject_case_document', 'sweep_stale_case_documents')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.name in ('complete_case_document', 'reject_case_document', 'sweep_stale_case_documents') then
      execute format('grant execute on function %s to service_role', f.sig);
    else
      execute format('grant execute on function %s to authenticated', f.sig);
      -- The service member answering a link has no account.
      if f.name in ('authorization_details', 'answer_case_authorization') then
        execute format('grant execute on function %s to anon', f.sig);
      end if;
    end if;
  end loop;
end $$;
