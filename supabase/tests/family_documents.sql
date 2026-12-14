-- Access tests for family documents (phase F3).
--
-- Runs as one transaction and rolls back. Each check raises an exception on
-- failure. Run it against a project with the Supabase SQL editor, psql or the
-- MCP execute_sql tool.
--
-- Cast, as in family_access.sql: A applicant, B another family, M the service
-- member A names, S1 and S2 staff, ADM administrator.

begin;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', email, '',
       now(), '{}', '{}', now(), now()
from (values
  ('0a0a0a0a-0000-4000-8000-00000000000a', 'a@family.test'),
  ('0b0b0b0b-0000-4000-8000-00000000000b', 'b@family.test'),
  ('0c0c0c0c-0000-4000-8000-00000000000c', 'member@family.test'),
  ('05050505-0000-4000-8000-000000000001', 's1@staff.test'),
  ('05050505-0000-4000-8000-000000000002', 's2@staff.test'),
  ('0d0d0d0d-0000-4000-8000-00000000000d', 'admin@staff.test')
) as t(id, email);
update public.profiles set role = 'staff' where id in
  ('05050505-0000-4000-8000-000000000001', '05050505-0000-4000-8000-000000000002');
update public.profiles set role = 'admin' where id = '0d0d0d0d-0000-4000-8000-00000000000d';

-- A opens a leave request and a retirement request about M. -------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$
declare r record;
begin
  select * into r from public.open_family_case('Dana', 'spouse', 'emergency-leave', 'army',
    'My husband''s father is in hospital and we need to know how emergency leave works.');
  perform set_config('t.leave', r.case_id::text, true);
  select * into r from public.open_family_case('Dana', 'spouse', 'early-retirement', 'navy',
    'We want to understand whether early retirement is possible for my husband.', 'member@family.test');
  perform set_config('t.retire', r.case_id::text, true);
  perform set_config('t.token', r.consent_token, true);
end $$;

-- A adds a document; she can't write the table directly.
do $$ begin
  perform set_config('t.d1', public.begin_family_document(current_setting('t.leave')::uuid,
    'Letter from the Red Cross', 'application/pdf', 120000)::text, true);
  if (select status from public.family_documents where id = current_setting('t.d1')::uuid) <> 'waiting' then
    raise exception 'FAIL A: a new document is not waiting';
  end if;
  if (select uploader_kind from public.family_documents where id = current_setting('t.d1')::uuid) <> 'applicant' then
    raise exception 'FAIL A: uploader kind not recorded';
  end if;
end $$;
do $$ begin
  insert into public.family_documents (case_id, label) values (current_setting('t.leave')::uuid, 'Direct');
  raise exception 'FAIL A: wrote family_documents directly';
exception when insufficient_privilege then null; end $$;

-- Not before the service member agrees.
do $$ begin
  perform public.begin_family_document(current_setting('t.retire')::uuid, 'Retirement letter', 'application/pdf', 1000);
  raise exception 'FAIL A: added a document to an unconfirmed retirement request';
exception when others then if sqlerrm <> 'consent-required' then raise; end if; end $$;

-- Type, size and label checks.
do $$ begin
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Big scan', 'application/pdf', 10485761);
  raise exception 'FAIL A: accepted a file over 10 MB';
exception when others then if sqlerrm <> 'too-large' then raise; end if; end $$;
do $$ begin
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Phone photo', 'image/heic', 1000);
  raise exception 'FAIL A: accepted a HEIC file';
exception when others then if sqlerrm <> 'not-supported' then raise; end if; end $$;
do $$ begin
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Card 123-45-6789', 'image/jpeg', 1000);
  raise exception 'FAIL A: stored a Social Security number in a label';
exception when check_violation then null; end $$;

-- Starting the check twice fails the second time; nobody else can start it.
do $$ begin
  if (select case_id from public.start_family_document_check(current_setting('t.d1')::uuid))
     <> current_setting('t.leave')::uuid then
    raise exception 'FAIL A: starting the check did not return the request';
  end if;
end $$;
do $$ begin
  perform public.start_family_document_check(current_setting('t.d1')::uuid);
  raise exception 'FAIL A: started the same check twice';
exception when others then if sqlerrm <> 'not-waiting' then raise; end if; end $$;

-- Opening needs a ready file.
do $$ begin
  perform set_config('t.d2', public.begin_family_document(current_setting('t.leave')::uuid,
    'Hospital address', 'image/png', 5000)::text, true);
end $$;
do $$ begin
  perform public.open_family_document(current_setting('t.d2')::uuid);
  raise exception 'FAIL A: opened a document that is not ready';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

-- B sees and touches nothing. ----------------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0b0b0b0b-0000-4000-8000-00000000000b","email":"b@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_documents) <> 0 then raise exception 'FAIL B: sees another family''s documents'; end if;
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Not mine', 'image/jpeg', 1000);
  raise exception 'FAIL B: added a document to another family''s request';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.start_family_document_check(current_setting('t.d2')::uuid);
  raise exception 'FAIL B: started a check on another family''s document';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.delete_family_document(current_setting('t.d2')::uuid);
  raise exception 'FAIL B: deleted another family''s document';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

-- Ready, then opened. -------------------------------------------------------------------------
update public.family_documents set status = 'ready', mime = 'application/pdf', ready_at = now()
 where id = current_setting('t.d1')::uuid;
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if public.open_family_document(current_setting('t.d1')::uuid)
     <> current_setting('t.leave') || '/' || current_setting('t.d1') || '.pdf' then
    raise exception 'FAIL A: wrong path for a ready PDF';
  end if;
  if not exists (select 1 from public.family_case_events
                  where case_id = current_setting('t.leave')::uuid and kind = 'document'
                    and document_action = 'opened' and document_label = 'Letter from the Red Cross') then
    raise exception 'FAIL A: opening was not recorded in the history';
  end if;
end $$;
reset role;

-- Limits: 5 at a time, 10 a day. ---------------------------------------------------------------
delete from public.family_documents where case_id = current_setting('t.leave')::uuid;
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  for i in 1..5 loop
    perform public.begin_family_document(current_setting('t.leave')::uuid, 'Page ' || i, 'image/jpeg', 1000);
  end loop;
end $$;
do $$ begin
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Page 6', 'image/jpeg', 1000);
  raise exception 'FAIL A: a sixth document was accepted';
exception when others then if sqlerrm <> 'too-many-documents' then raise; end if; end $$;
reset role;
update public.family_documents set status = 'rejected', reject_reason = 'unreadable'
 where case_id = current_setting('t.leave')::uuid;
set local role authenticated;
do $$ begin
  for i in 6..10 loop
    perform public.begin_family_document(current_setting('t.leave')::uuid, 'Page ' || i, 'image/jpeg', 1000);
  end loop;
end $$;
reset role;
update public.family_documents set status = 'rejected', reject_reason = 'unreadable'
 where case_id = current_setting('t.leave')::uuid;
set local role authenticated;
do $$ begin
  perform public.begin_family_document(current_setting('t.leave')::uuid, 'Page 11', 'image/jpeg', 1000);
  raise exception 'FAIL A: an 11th upload in a day was accepted';
exception when others then if sqlerrm <> 'too-many-uploads' then raise; end if; end $$;
reset role;
delete from public.family_documents where case_id = current_setting('t.leave')::uuid;

-- After M agrees, M can add to the retirement request; M can't touch A's. ------------------------
select set_config('request.jwt.claims',
  '{"sub":"0c0c0c0c-0000-4000-8000-00000000000c","email":"member@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.answer_family_consent(current_setting('t.token'), 'confirmed');
  perform set_config('t.dm', public.begin_family_document(current_setting('t.retire')::uuid,
    'Retirement point statement', 'application/pdf', 4000)::text, true);
  if (select uploader_kind from public.family_documents where id = current_setting('t.dm')::uuid) <> 'member' then
    raise exception 'FAIL M: uploader kind not member';
  end if;
end $$;
reset role;

-- A deletes her own document after the request has closed. -------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform set_config('t.d3', public.begin_family_document(current_setting('t.leave')::uuid,
    'Funeral home details', 'image/jpeg', 3000)::text, true);
end $$;
reset role;
update public.family_documents set status = 'ready', mime = 'image/jpeg', ready_at = now()
 where id = current_setting('t.d3')::uuid;
update public.family_cases set status = 'case-closed', closed_at = now()
 where id = current_setting('t.leave')::uuid;
set local role authenticated;
do $$ begin
  perform public.start_family_document_check(current_setting('t.dm')::uuid);
  raise exception 'FAIL A: started a check on the member''s document';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.delete_family_document(current_setting('t.dm')::uuid);
  raise exception 'FAIL A: deleted the member''s document';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.delete_family_document(current_setting('t.d3')::uuid);
  if exists (select 1 from public.family_documents where id = current_setting('t.d3')::uuid) then
    raise exception 'FAIL A: deleted document still there';
  end if;
  if not exists (select 1 from public.family_case_events where case_id = current_setting('t.leave')::uuid
                  and document_action = 'deleted' and document_label = 'Funeral home details') then
    raise exception 'FAIL A: deletion not in the history';
  end if;
end $$;
do $$ begin
  perform public.open_family_document(current_setting('t.d3')::uuid);
  raise exception 'FAIL A: opened a deleted document';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;
do $$ begin
  if (select count(*) from private.storage_deletions
       where path like current_setting('t.leave') || '/' || current_setting('t.d3') || '%') < 2 then
    raise exception 'FAIL A: the deleted document''s files were not queued';
  end if;
end $$;

-- Staff removal: only the assigned staff member or an administrator. ----------------------------
update public.family_documents set status = 'ready', mime = 'application/pdf', ready_at = now()
 where id = current_setting('t.dm')::uuid;
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000001","email":"s1@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.staff_assign_family_case(current_setting('t.retire')::uuid, auth.uid());
end $$;
reset role;
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000002","email":"s2@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.staff_remove_family_document(current_setting('t.dm')::uuid, 'Not yours to remove');
  raise exception 'FAIL S2: removed a document on S1''s request';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000001","email":"s1@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.staff_remove_family_document(current_setting('t.dm')::uuid, '');
  raise exception 'FAIL S1: removed a document without a reason';
exception when others then if sqlerrm <> 'reason-required' then raise; end if; end $$;
do $$ begin
  perform public.staff_remove_family_document(current_setting('t.dm')::uuid, 'It showed an ID number');
  if exists (select 1 from public.family_documents where id = current_setting('t.dm')::uuid) then
    raise exception 'FAIL S1: removed document still there';
  end if;
end $$;
reset role;
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if not exists (select 1 from public.family_case_events where case_id = current_setting('t.retire')::uuid
                  and document_action = 'removed' and note = 'It showed an ID number') then
    raise exception 'FAIL A: the family does not see why a document was removed';
  end if;
end $$;
reset role;

-- Service-only functions: the rebuild, the sweep and the deletion queue. -------------------------
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.complete_family_document(gen_random_uuid(), 'application/pdf', 1, 1);
  raise exception 'FAIL A: called complete_family_document';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.reject_family_document(gen_random_uuid(), 'unreadable');
  raise exception 'FAIL A: called reject_family_document';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.family_document_deletions(10);
  raise exception 'FAIL A: read the deletion queue';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.family_document_deletions_done(array[1]::bigint[]);
  raise exception 'FAIL A: cleared the deletion queue';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.sweep_stale_family_documents();
  raise exception 'FAIL A: ran the sweep';
exception when insufficient_privilege then null; end $$;
reset role;

-- Rows for the service tests, on the open retirement request.
insert into public.family_documents (id, case_id, uploaded_by, uploader_kind, label, status, mime, bytes, created_at)
values
  ('d0c00000-0000-4000-8000-000000000001', current_setting('t.retire')::uuid,
   '0a0a0a0a-0000-4000-8000-00000000000a', 'applicant', 'Checked', 'checking', 'image/png', 900, now()),
  ('d0c00000-0000-4000-8000-000000000002', current_setting('t.retire')::uuid,
   '0a0a0a0a-0000-4000-8000-00000000000a', 'applicant', 'Still waiting', 'waiting', 'image/png', 900, now()),
  ('d0c00000-0000-4000-8000-000000000003', current_setting('t.retire')::uuid,
   '0a0a0a0a-0000-4000-8000-00000000000a', 'applicant', 'Tab closed', 'checking', 'image/png', 900,
   now() - interval '2 hours'),
  ('d0c00000-0000-4000-8000-000000000004', current_setting('t.retire')::uuid,
   '0a0a0a0a-0000-4000-8000-00000000000a', 'applicant', 'Old refusal', 'rejected', 'image/png', 900,
   now() - interval '25 hours');
update public.family_documents set reject_reason = 'unreadable' where id = 'd0c00000-0000-4000-8000-000000000004';

set local role service_role;
do $$ begin
  perform public.complete_family_document('d0c00000-0000-4000-8000-000000000001', 'image/jpeg', 700, 1);
  if (select status from public.family_documents where id = 'd0c00000-0000-4000-8000-000000000001') <> 'ready' then
    raise exception 'FAIL service: completed document not ready';
  end if;
  if not exists (select 1 from public.family_case_events where case_id = current_setting('t.retire')::uuid
                  and document_action = 'added' and document_label = 'Checked'
                  and actor_id = '0a0a0a0a-0000-4000-8000-00000000000a') then
    raise exception 'FAIL service: adding not in the history';
  end if;
end $$;
reset role;
do $$ begin
  if not exists (select 1 from private.storage_deletions where bucket = 'family-uploads-incoming'
                  and path = current_setting('t.retire') || '/d0c00000-0000-4000-8000-000000000001') then
    raise exception 'FAIL service: the original was not queued once the rebuilt file was ready';
  end if;
end $$;
set local role service_role;
do $$ begin
  perform public.complete_family_document('d0c00000-0000-4000-8000-000000000002', 'image/jpeg', 700, 1);
  raise exception 'FAIL service: completed a document that was never checked';
exception when others then if sqlerrm <> 'not-checking' then raise; end if; end $$;
do $$ begin
  perform public.sweep_stale_family_documents();
end $$;
reset role;
do $$ begin
  if (select status || '/' || reject_reason from public.family_documents
       where id = 'd0c00000-0000-4000-8000-000000000003') <> 'rejected/interrupted' then
    raise exception 'FAIL sweep: an interrupted upload was not marked';
  end if;
  if not exists (select 1 from private.storage_deletions where bucket = 'family-uploads-incoming'
                  and path = current_setting('t.retire') || '/d0c00000-0000-4000-8000-000000000003') then
    raise exception 'FAIL sweep: the interrupted original was not queued';
  end if;
  if not exists (select 1 from private.storage_deletions where bucket = 'family-documents'
                  and path = current_setting('t.retire') || '/d0c00000-0000-4000-8000-000000000003.jpg') then
    raise exception 'FAIL sweep: a rebuilt file saved before the interruption was not queued';
  end if;
  if exists (select 1 from public.family_documents where id = 'd0c00000-0000-4000-8000-000000000004') then
    raise exception 'FAIL sweep: a day-old refusal was kept';
  end if;
  if (select status from public.family_documents where id = 'd0c00000-0000-4000-8000-000000000002') <> 'waiting' then
    raise exception 'FAIL sweep: touched an upload still in progress';
  end if;
end $$;
set local role service_role;
do $$ begin
  perform public.reject_family_document('d0c00000-0000-4000-8000-000000000002', 'unreadable');
end $$;
reset role;
do $$ begin
  if (select count(*) from private.storage_deletions
       where path like current_setting('t.retire') || '/d0c00000-0000-4000-8000-000000000002%') < 3 then
    raise exception 'FAIL reject: not every file the document could have was queued';
  end if;
end $$;

-- Withdrawal takes the member's own documents with it; the family's stay. ------------------------
insert into public.family_documents (id, case_id, uploaded_by, uploader_kind, label, status, mime, bytes)
values ('d0c00000-0000-4000-8000-000000000005', current_setting('t.retire')::uuid,
        '0c0c0c0c-0000-4000-8000-00000000000c', 'member', 'Member''s own', 'ready', 'application/pdf', 900);
select set_config('request.jwt.claims',
  '{"sub":"0c0c0c0c-0000-4000-8000-00000000000c","email":"member@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.withdraw_family_consent(current_setting('t.retire')::uuid);
end $$;
reset role;
do $$ begin
  if exists (select 1 from public.family_documents where id = 'd0c00000-0000-4000-8000-000000000005') then
    raise exception 'FAIL withdrawal: the member''s document outlived the agreement';
  end if;
  if not exists (select 1 from private.storage_deletions
                  where path = current_setting('t.retire') || '/d0c00000-0000-4000-8000-000000000005.pdf') then
    raise exception 'FAIL withdrawal: the member''s file was not queued';
  end if;
  if not exists (select 1 from public.family_documents where id = 'd0c00000-0000-4000-8000-000000000001') then
    raise exception 'FAIL withdrawal: the family''s document went too';
  end if;
end $$;

-- The purge queues a closed request's files before deleting it. ---------------------------------
update public.family_cases set closed_at = now() - interval '71 hours'
 where id = current_setting('t.leave')::uuid;
insert into public.family_documents (id, case_id, uploaded_by, uploader_kind, label, status, mime, bytes)
values ('d0c00000-0000-4000-8000-000000000006', current_setting('t.leave')::uuid,
        '0a0a0a0a-0000-4000-8000-00000000000a', 'applicant', 'Kept to the end', 'ready', 'application/pdf', 900);
do $$ begin
  perform private.purge_closed_family_cases(interval '70 hours');
  if exists (select 1 from public.family_cases where id = current_setting('t.leave')::uuid) then
    raise exception 'FAIL purge: request closed 71 hours ago kept with a 70-hour window';
  end if;
  if not exists (select 1 from private.storage_deletions where bucket = 'family-documents'
                  and path = current_setting('t.leave') || '/d0c00000-0000-4000-8000-000000000006.pdf') then
    raise exception 'FAIL purge: the request''s file was not queued';
  end if;
end $$;

-- The sweep reads the queue and clears what it deleted. ------------------------------------------
set local role service_role;
do $$
declare v_ids bigint[];
begin
  select array_agg(id) into v_ids from public.family_document_deletions(1000);
  if coalesce(array_length(v_ids, 1), 0) < 3 then
    raise exception 'FAIL queue: expected the queued files';
  end if;
  perform public.family_document_deletions_done(v_ids);
  if exists (select 1 from public.family_document_deletions(1000) where id = any(v_ids)) then
    raise exception 'FAIL queue: cleared rows still listed';
  end if;
end $$;
reset role;

select 'family documents tests passed' as result;

rollback;
