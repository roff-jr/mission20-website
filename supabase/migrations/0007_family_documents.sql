-- F3: documents on family requests. Design:
-- docs/superpowers/specs/2026-12-14-family-document-uploads-design.md
--
-- Every decision about who may add, open or delete a document is made here,
-- by a function called as the signed-in person. Only after it says yes does
-- server code with the service role key touch storage. Signed-in users get no
-- storage policies at all.

-- 1. Documents --------------------------------------------------------------------------

create table public.family_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.family_cases (id) on delete cascade,
  uploaded_by uuid references auth.users (id) on delete set null,
  uploader_kind text not null check (uploader_kind in ('applicant', 'member')),
  -- What it is, in the family's words. The original file name is never kept.
  label text not null check (char_length(label) between 1 and 80),
  status text not null default 'waiting' check (status in ('waiting', 'checking', 'ready', 'rejected')),
  reject_reason text check (reject_reason is null or reject_reason in
    ('not-supported', 'too-large', 'too-many-pages', 'password', 'unreadable', 'interrupted')),
  -- The declared type until the rebuild finishes, then the rebuilt one.
  mime text check (mime is null or mime in ('application/pdf', 'image/jpeg', 'image/png')),
  bytes integer,
  pages integer,
  created_at timestamptz not null default now(),
  ready_at timestamptz,
  constraint family_documents_no_identifiers check (
    label !~ '(^|[^0-9])[0-9]{3}[- ]?[0-9]{2}[- ]?[0-9]{4}([^0-9]|$)'
    and label !~ '([0-9][ -]?){12,}'
  )
);
create index family_documents_case_idx on public.family_documents (case_id, created_at);
create index family_documents_uploader_idx on public.family_documents (uploaded_by, created_at);

alter table public.family_documents enable row level security;
grant select on public.family_documents to authenticated;
create policy family_documents_read on public.family_documents for select to authenticated
  using (private.family_access(case_id) is not null);

-- 2. History ------------------------------------------------------------------------------

alter table public.family_case_events drop constraint family_case_events_kind_check;
alter table public.family_case_events add constraint family_case_events_kind_check
  check (kind in ('opened', 'status', 'consent', 'assigned', 'document'));
alter table public.family_case_events
  add column document_action text check (document_action is null or document_action in
    ('added', 'opened', 'deleted', 'removed')),
  add column document_label text check (document_label is null or char_length(document_label) <= 80);

-- 3. Files waiting to be deleted from storage ---------------------------------------------
-- Queued in the same transaction that decides a file must go; the hourly sweep
-- deletes it through the Storage API and clears the row.

create table private.storage_deletions (
  id bigint generated always as identity primary key,
  bucket text not null check (bucket in ('family-uploads-incoming', 'family-documents')),
  path text not null,
  queued_at timestamptz not null default now()
);
revoke all on private.storage_deletions from public, anon, authenticated;

create function private.queue_family_document_files(p_case_id uuid, p_id uuid) returns void
language sql security definer set search_path = '' as $$
  insert into private.storage_deletions (bucket, path) values
    ('family-uploads-incoming', p_case_id || '/' || p_id),
    ('family-documents', p_case_id || '/' || p_id || '.pdf'),
    ('family-documents', p_case_id || '/' || p_id || '.jpg');
$$;
revoke all on function private.queue_family_document_files(uuid, uuid) from public, anon, authenticated;

-- 4. Storage buckets: private, no policies for signed-in users --------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('family-uploads-incoming', 'family-uploads-incoming', false, 10485760,
   array['application/pdf', 'image/jpeg', 'image/png']),
  ('family-documents', 'family-documents', false, 26214400,
   array['application/pdf', 'image/jpeg'])
on conflict (id) do nothing;

-- 5. Functions for families and staff ----------------------------------------------------

create function public.begin_family_document(p_case_id uuid, p_label text, p_mime text, p_bytes integer)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  select * into v_case from public.family_cases where id = p_case_id for update;
  if not found or (v_case.applicant_id is distinct from v_uid and v_case.member_id is distinct from v_uid) then
    raise exception 'not-found';
  end if;
  if v_case.closed_at is not null then
    raise exception 'case-closed';
  end if;
  if v_case.consent not in ('not-needed', 'confirmed') then
    raise exception 'consent-required';
  end if;
  if p_mime is null or p_mime not in ('application/pdf', 'image/jpeg', 'image/png') then
    raise exception 'not-supported';
  end if;
  if p_bytes is null or p_bytes < 1 or p_bytes > 10485760 then
    raise exception 'too-large';
  end if;
  if (select count(*) from public.family_documents
       where case_id = p_case_id and status <> 'rejected') >= 5 then
    raise exception 'too-many-documents';
  end if;
  if (select count(*) from public.family_documents
       where uploaded_by = v_uid and created_at > now() - interval '1 day') >= 10 then
    raise exception 'too-many-uploads';
  end if;

  insert into public.family_documents (case_id, uploaded_by, uploader_kind, label, mime, bytes)
  values (p_case_id, v_uid,
          case when v_case.applicant_id = v_uid then 'applicant' else 'member' end,
          btrim(coalesce(p_label, '')), p_mime, p_bytes)
  returning id into v_id;
  return v_id;
end $$;

-- The uploader starts the rebuild, once.
create function public.start_family_document_check(p_id uuid)
returns table (case_id uuid, mime text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents d where d.id = p_id for update;
  if not found or v_doc.uploaded_by is distinct from auth.uid()
     or private.family_access(v_doc.case_id) is distinct from 'family' then
    raise exception 'not-found';
  end if;
  if v_doc.status <> 'waiting' then
    raise exception 'not-waiting';
  end if;
  update public.family_documents d set status = 'checking' where d.id = p_id;
  return query select v_doc.case_id, v_doc.mime;
end $$;

-- Anyone who can see the request can open a ready document. Every opening is
-- in the history the family sees.
create function public.open_family_document(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents where id = p_id;
  if not found or private.family_access(v_doc.case_id) is null or v_doc.status <> 'ready' then
    raise exception 'not-found';
  end if;
  insert into public.family_case_events (case_id, kind, document_action, document_label, actor_id)
  values (v_doc.case_id, 'document', 'opened', v_doc.label, auth.uid());
  return v_doc.case_id || '/' || v_doc.id || case when v_doc.mime = 'application/pdf' then '.pdf' else '.jpg' end;
end $$;

-- The person who added a document can delete it, even after the request closes.
create function public.delete_family_document(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_doc public.family_documents;
begin
  select * into v_doc from public.family_documents where id = p_id for update;
  if not found or v_doc.uploaded_by is distinct from auth.uid()
     or private.family_access(v_doc.case_id) is distinct from 'family' then
    raise exception 'not-found';
  end if;
  perform private.queue_family_document_files(v_doc.case_id, v_doc.id);
  delete from public.family_documents where id = p_id;
  insert into public.family_case_events (case_id, kind, document_action, document_label, actor_id)
  values (v_doc.case_id, 'document', 'deleted', v_doc.label, auth.uid());
end $$;

-- Staff remove a document that shouldn't be there, and say why.
create function public.staff_remove_family_document(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_doc public.family_documents;
  v_case public.family_cases;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  select * into v_doc from public.family_documents where id = p_id for update;
  if not found or private.family_access(v_doc.case_id) is distinct from 'staff' then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = v_doc.case_id;
  if v_case.assigned_to is distinct from v_uid
     and not exists (select 1 from public.profiles where id = v_uid and role = 'admin') then
    raise exception 'claim-first';
  end if;
  if char_length(v_reason) not between 1 and 300 then
    raise exception 'reason-required';
  end if;
  perform private.queue_family_document_files(v_doc.case_id, v_doc.id);
  delete from public.family_documents where id = p_id;
  insert into public.family_case_events (case_id, kind, document_action, document_label, note, actor_id)
  values (v_doc.case_id, 'document', 'removed', v_doc.label, v_reason, v_uid);
end $$;

revoke all on function public.begin_family_document(uuid, text, text, integer) from public, anon;
revoke all on function public.start_family_document_check(uuid) from public, anon;
revoke all on function public.open_family_document(uuid) from public, anon;
revoke all on function public.delete_family_document(uuid) from public, anon;
revoke all on function public.staff_remove_family_document(uuid, text) from public, anon;
grant execute on function public.begin_family_document(uuid, text, text, integer) to authenticated;
grant execute on function public.start_family_document_check(uuid) to authenticated;
grant execute on function public.open_family_document(uuid) to authenticated;
grant execute on function public.delete_family_document(uuid) to authenticated;
grant execute on function public.staff_remove_family_document(uuid, text) to authenticated;
