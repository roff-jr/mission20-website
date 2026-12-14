-- Access tests for the family assistance tables (phase F2).
--
-- Runs as one transaction and rolls back, so it leaves nothing behind. Each
-- check raises an exception on failure, which aborts the run. Run it against a
-- project with: the Supabase SQL editor, psql, or the MCP execute_sql tool.
--
-- Cast:
--   A   applicant (spouse) with two cases
--   B   another applicant, who must never see A's cases
--   M   the service member A names for the retirement case
--   S1  staff, S2 staff, ADM administrator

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

-- The sign-up trigger made a profile for each, all applicants.
do $$ begin
  if (select count(*) from public.profiles where role = 'applicant' and id::text in (
      '0a0a0a0a-0000-4000-8000-00000000000a', '0b0b0b0b-0000-4000-8000-00000000000b',
      '0c0c0c0c-0000-4000-8000-00000000000c', '05050505-0000-4000-8000-000000000001',
      '05050505-0000-4000-8000-000000000002', '0d0d0d0d-0000-4000-8000-00000000000d')) <> 6 then
    raise exception 'FAIL profiles: sign-up trigger did not create six applicant profiles';
  end if;
end $$;

update public.profiles set role = 'staff' where id in
  ('05050505-0000-4000-8000-000000000001', '05050505-0000-4000-8000-000000000002');
update public.profiles set role = 'admin' where id = '0d0d0d0d-0000-4000-8000-00000000000d';

-- Anonymous visitors reach nothing. -----------------------------------------------
set local role anon;
do $$ begin
  perform 1 from public.family_cases;
  raise exception 'FAIL anon: read family_cases';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.open_family_case('Anon', 'spouse', 'documents', 'army', 'An anonymous attempt to open a case.');
  raise exception 'FAIL anon: opened a case';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.withdraw_family_consent('00000000-0000-4000-8000-000000000000');
  raise exception 'FAIL anon: called withdrawal';
exception when insufficient_privilege then null; end $$;
reset role;

-- A opens two cases. ------------------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;

do $$
declare r record;
begin
  select * into r from public.open_family_case('Dana', 'spouse', 'emergency-leave', 'army',
    'My husband''s father is in hospital and we need to know how emergency leave works.');
  if r.consent_token is not null then raise exception 'FAIL open: emergency leave case issued a consent token'; end if;
  perform set_config('t.leave', r.case_id::text, true);

  select * into r from public.open_family_case('Dana', 'spouse', 'early-retirement', 'navy',
    'We want to understand whether early retirement is possible for my husband.', 'Member@Family.test');
  if r.consent_token is null then raise exception 'FAIL open: retirement case by a spouse has no consent token'; end if;
  perform set_config('t.retire', r.case_id::text, true);
  perform set_config('t.token', r.consent_token, true);
end $$;

do $$ begin
  if (select count(*) from public.family_cases) <> 2 then raise exception 'FAIL A: does not see exactly two cases'; end if;
  if (select consent from public.family_cases where id = current_setting('t.retire')::uuid) <> 'pending' then
    raise exception 'FAIL A: retirement case consent is not pending';
  end if;
  if (select count(*) from public.family_case_events where case_id = current_setting('t.retire')::uuid) <> 2 then
    raise exception 'FAIL A: retirement case should have opened and consent events';
  end if;
end $$;

-- A can't write tables directly or read consent links.
do $$ begin
  update public.family_cases set status = 'guidance-completed' where id = current_setting('t.leave')::uuid;
  raise exception 'FAIL A: updated a case directly';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.family_case_messages (case_id, author_kind, body)
  values (current_setting('t.leave')::uuid, 'staff', 'pretending to be staff');
  raise exception 'FAIL A: inserted a message directly';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform 1 from public.family_consent_requests;
  raise exception 'FAIL A: read consent requests';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update public.profiles set role = 'admin' where id = auth.uid();
  raise exception 'FAIL A: changed own role';
exception when insufficient_privilege then null; end $$;

-- A writes a message, can't write a staff note, can't use the staff functions.
do $$ begin
  perform public.post_family_message(current_setting('t.leave')::uuid, 'Is there anything we should prepare?');
end $$;
do $$ begin
  perform public.post_family_message(current_setting('t.leave')::uuid, 'secret', true);
  raise exception 'FAIL A: posted an internal note';
exception when others then if sqlerrm <> 'not-allowed' then raise; end if; end $$;
do $$ begin
  perform public.staff_set_family_case_status(current_setting('t.leave')::uuid, 'guidance-completed');
  raise exception 'FAIL A: changed status';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.family_case_recipients(current_setting('t.leave')::uuid);
  raise exception 'FAIL A: read recipients';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.answer_family_consent(current_setting('t.token'), 'confirmed');
  raise exception 'FAIL A: confirmed consent on the member''s behalf';
exception when others then if sqlerrm <> 'wrong-account' then raise; end if; end $$;
do $$ begin
  if (select state from public.family_consent_details(current_setting('t.token'))) <> 'wrong-account' then
    raise exception 'FAIL A: saw consent details meant for the member';
  end if;
  if (select applicant_email from public.family_consent_details(current_setting('t.token'))) is not null then
    raise exception 'FAIL A: wrong account was shown an email address';
  end if;
end $$;
-- Sensitive identifiers are refused even if the form's check is bypassed.
do $$ begin
  perform public.open_family_case('Dana', 'spouse', 'documents', 'army', 'His number is 123-45-6789, can you check it?');
  raise exception 'FAIL A: stored a Social Security number';
exception when check_violation then null; end $$;
do $$ begin
  perform public.open_family_case('Dana', 'spouse', 'early-retirement', 'army', 'Asking about my own email address here.', 'a@family.test');
  raise exception 'FAIL A: named themselves as the service member';
exception when others then if sqlerrm <> 'member-email-is-yours' then raise; end if; end $$;
reset role;

-- B sees none of it. ----------------------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0b0b0b0b-0000-4000-8000-00000000000b","email":"b@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_cases) <> 0 then raise exception 'FAIL B: sees another family''s case'; end if;
  if (select count(*) from public.family_case_events) <> 0 then raise exception 'FAIL B: sees another family''s history'; end if;
  if (select count(*) from public.family_case_messages) <> 0 then raise exception 'FAIL B: sees another family''s messages'; end if;
  if (select count(*) from public.profiles) <> 1 then raise exception 'FAIL B: sees other profiles'; end if;
end $$;
do $$ begin
  perform public.post_family_message(current_setting('t.leave')::uuid, 'Hello from a stranger');
  raise exception 'FAIL B: wrote on another family''s case';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.mark_family_consent_emailed(current_setting('t.retire')::uuid);
  raise exception 'FAIL B: touched another family''s case';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  perform public.withdraw_family_consent(current_setting('t.retire')::uuid);
  raise exception 'FAIL B: withdrew on another family''s case';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

-- S1 works the queue. -----------------------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000001","email":"s1@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_cases) <> 2 then raise exception 'FAIL S1: does not see the unassigned queue'; end if;
  perform public.staff_set_family_case_status(current_setting('t.leave')::uuid, 'initial-review');
  raise exception 'FAIL S1: changed status without claiming';
exception when others then if sqlerrm <> 'claim-first' then raise; end if; end $$;
do $$ begin
  perform public.staff_assign_family_case(current_setting('t.leave')::uuid, '05050505-0000-4000-8000-000000000002');
  raise exception 'FAIL S1: assigned a case to someone else';
exception when others then if sqlerrm <> 'not-allowed' then raise; end if; end $$;
do $$ begin
  perform public.staff_assign_family_case(current_setting('t.leave')::uuid, auth.uid());
  perform public.staff_assign_family_case(current_setting('t.retire')::uuid, auth.uid());
  perform public.staff_set_family_case_status(current_setting('t.leave')::uuid, 'initial-review', 'We have your question.');
  perform public.post_family_message(current_setting('t.leave')::uuid, 'Start with the Red Cross. Here is what they will ask.');
  perform public.post_family_message(current_setting('t.leave')::uuid, 'Family seems calm; no scam signs.', true);
  if (select count(*) from public.family_case_recipients(current_setting('t.leave')::uuid)) <> 1 then
    raise exception 'FAIL S1: recipients for a leave case should be the applicant only';
  end if;
end $$;
-- Consent gate.
do $$ begin
  perform public.staff_set_family_case_status(current_setting('t.retire')::uuid, 'documentation-preparation');
  raise exception 'FAIL S1: moved an unconfirmed retirement case into document work';
exception when others then if sqlerrm <> 'consent-required' then raise; end if; end $$;
do $$ begin
  perform public.staff_set_family_case_status(current_setting('t.retire')::uuid, 'initial-review');
end $$;
do $$ begin
  perform public.withdraw_family_consent(current_setting('t.retire')::uuid);
  raise exception 'FAIL S1: staff withdrew the member''s agreement';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

-- S2 can't see or touch S1's cases. ---------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000002","email":"s2@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_cases) <> 0 then raise exception 'FAIL S2: sees cases assigned to S1'; end if;
  if (select count(*) from public.family_case_messages) <> 0 then raise exception 'FAIL S2: sees S1''s case messages'; end if;
  perform public.staff_set_family_case_status(current_setting('t.leave')::uuid, 'guidance-completed');
  raise exception 'FAIL S2: changed S1''s case';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
do $$ begin
  if (select count(*) from public.profiles) <> 3 then raise exception 'FAIL S2: should see the three staff profiles only'; end if;
end $$;
reset role;

-- A sees staff replies but not staff notes or assignments. -------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_case_messages where case_id = current_setting('t.leave')::uuid) <> 2 then
    raise exception 'FAIL A: should see own message and the staff reply only';
  end if;
  if exists (select 1 from public.family_case_messages where internal) then raise exception 'FAIL A: sees a staff note'; end if;
  if exists (select 1 from public.family_case_events where kind = 'assigned') then raise exception 'FAIL A: sees assignments'; end if;
  if (select status from public.family_cases where id = current_setting('t.leave')::uuid) <> 'initial-review' then
    raise exception 'FAIL A: status change not visible';
  end if;
end $$;
reset role;

-- M confirms from their own account. ----------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"0c0c0c0c-0000-4000-8000-00000000000c","email":"member@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_cases) <> 0 then raise exception 'FAIL M: sees the case before confirming'; end if;
  if (select state from public.family_consent_details(current_setting('t.token'))) <> 'open' then
    raise exception 'FAIL M: consent details not open for the named member';
  end if;
  if (select applicant_email from public.family_consent_details(current_setting('t.token'))) <> 'a@family.test' then
    raise exception 'FAIL M: the requester''s sign-in email is not shown';
  end if;
  perform public.answer_family_consent(current_setting('t.token'), 'confirmed');
  if (select count(*) from public.family_cases) <> 1 then raise exception 'FAIL M: does not see the case after confirming'; end if;
  if (select state from public.family_consent_details(current_setting('t.token'))) <> 'confirmed' then
    raise exception 'FAIL M: answered link does not report confirmed';
  end if;
end $$;
do $$ begin
  perform public.answer_family_consent(current_setting('t.token'), 'declined');
  raise exception 'FAIL M: answered twice';
exception when others then if sqlerrm <> 'already-answered' then raise; end if; end $$;
reset role;

do $$ begin
  if exists (select 1 from public.family_consent_requests where member_email is not null
              and case_id = current_setting('t.retire')::uuid) then
    raise exception 'FAIL consent: member email kept after the answer';
  end if;
end $$;

-- After consent, S1 can move the case on, then close it; A can no longer write. -------------------
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000001","email":"s1@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.staff_set_family_case_status(current_setting('t.retire')::uuid, 'documentation-preparation');
  if (select count(*) from public.family_case_recipients(current_setting('t.retire')::uuid)) <> 2 then
    raise exception 'FAIL S1: recipients should be applicant and confirmed member';
  end if;
  perform public.staff_set_family_case_status(current_setting('t.leave')::uuid, 'case-closed');
end $$;
reset role;

-- The service member withdraws. Only they can; it ends their access and the gated step.
select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.withdraw_family_consent(current_setting('t.retire')::uuid);
  raise exception 'FAIL A: withdrew the service member''s agreement';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

select set_config('request.jwt.claims',
  '{"sub":"0c0c0c0c-0000-4000-8000-00000000000c","email":"member@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if public.withdraw_family_consent(current_setting('t.retire')::uuid) is null then
    raise exception 'FAIL M: withdrawal returned no reference';
  end if;
  if (select count(*) from public.family_cases) <> 0 then raise exception 'FAIL M: still sees the case after withdrawing'; end if;
end $$;
do $$ begin
  perform public.withdraw_family_consent(current_setting('t.retire')::uuid);
  raise exception 'FAIL M: withdrew twice';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

do $$ begin
  if (select consent from public.family_cases where id = current_setting('t.retire')::uuid) <> 'withdrawn' then
    raise exception 'FAIL withdrawal: consent not marked withdrawn';
  end if;
  if (select status from public.family_cases where id = current_setting('t.retire')::uuid) <> 'initial-review' then
    raise exception 'FAIL withdrawal: gated step not moved back to initial review';
  end if;
  if not exists (select 1 from public.family_case_events where case_id = current_setting('t.retire')::uuid
                  and kind = 'consent' and consent = 'withdrawn' and visible_to_family) then
    raise exception 'FAIL withdrawal: not in the family''s history';
  end if;
end $$;

select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000001","email":"s1@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_case_recipients(current_setting('t.retire')::uuid)) <> 1 then
    raise exception 'FAIL S1: a member who withdrew still gets emails';
  end if;
  perform public.staff_set_family_case_status(current_setting('t.retire')::uuid, 'documentation-preparation');
  raise exception 'FAIL S1: moved a withdrawn case into document work';
exception when others then if sqlerrm <> 'consent-required' then raise; end if; end $$;
reset role;

select set_config('request.jwt.claims',
  '{"sub":"0a0a0a0a-0000-4000-8000-00000000000a","email":"a@family.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  perform public.post_family_message(current_setting('t.leave')::uuid, 'One more question');
  raise exception 'FAIL A: wrote on a closed case';
exception when others then if sqlerrm <> 'case-closed' then raise; end if; end $$;
-- Rate limit: A has opened two cases today; a third is allowed, a fourth is not.
do $$ begin
  perform public.open_family_case('Dana', 'spouse', 'documents', 'army', 'Which documents should we keep ready at home?');
end $$;
do $$ begin
  perform public.open_family_case('Dana', 'spouse', 'documents', 'army', 'A fourth question opened on the same day.');
  raise exception 'FAIL A: opened a fourth case in one day';
exception when others then if sqlerrm <> 'too-many-cases' then raise; end if; end $$;
reset role;

-- A staff member who opens a case of their own works it as family, not staff. ---------------------
select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000002","email":"s2@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$
declare r record;
begin
  select * into r from public.open_family_case('Sam', 'self', 'separation-transition', 'air-force',
    'I am separating next year and want to understand the transition steps.');
  perform set_config('t.own', r.case_id::text, true);
  if (select consent from public.family_cases where id = r.case_id) <> 'not-needed' then
    raise exception 'FAIL S2: own case should not need consent';
  end if;
end $$;
do $$ begin
  perform public.staff_assign_family_case(current_setting('t.own')::uuid, auth.uid());
  raise exception 'FAIL S2: claimed own case';
exception when others then if sqlerrm <> 'not-found' then raise; end if; end $$;
reset role;

select set_config('request.jwt.claims',
  '{"sub":"0d0d0d0d-0000-4000-8000-00000000000d","email":"admin@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if (select count(*) from public.family_cases) < 4 then raise exception 'FAIL ADM: administrator does not see every case'; end if;
  perform public.staff_assign_family_case(current_setting('t.own')::uuid, '05050505-0000-4000-8000-000000000002');
  raise exception 'FAIL ADM: assigned a case to its own applicant';
exception when others then if sqlerrm <> 'not-staff' then raise; end if; end $$;
do $$ begin
  perform public.post_family_message(current_setting('t.own')::uuid, 'Note about this staff member''s own case.', true);
end $$;
reset role;

select set_config('request.jwt.claims',
  '{"sub":"05050505-0000-4000-8000-000000000002","email":"s2@staff.test","role":"authenticated"}', true);
set local role authenticated;
do $$ begin
  if exists (select 1 from public.family_case_messages where case_id = current_setting('t.own')::uuid and internal) then
    raise exception 'FAIL S2: sees staff notes on own case';
  end if;
end $$;
reset role;

-- Scheduled work. ---------------------------------------------------------------------------------
update public.family_cases set consent = 'pending', consent_expires_at = now() - interval '1 minute'
 where id = current_setting('t.retire')::uuid;
do $$ begin
  if private.expire_family_consents() < 1 then raise exception 'FAIL expiry: nothing expired'; end if;
  if (select consent from public.family_cases where id = current_setting('t.retire')::uuid) <> 'expired' then
    raise exception 'FAIL expiry: consent not marked expired';
  end if;
end $$;
do $$ begin
  perform private.purge_closed_family_cases(interval '1 hour');
  raise exception 'FAIL retention: accepted a period under 1 day';
exception when others then if sqlerrm not like 'retention period under 1 day%' then raise; end if; end $$;

-- One request closed 73 hours ago goes, with its messages and history; one
-- closed just now stays.
update public.family_cases set status = 'case-closed', closed_at = now() - interval '73 hours'
 where id = current_setting('t.leave')::uuid;
update public.family_cases set status = 'case-closed', closed_at = now()
 where id = current_setting('t.own')::uuid;
insert into public.family_case_messages (case_id, author_kind, body)
values (current_setting('t.leave')::uuid, 'applicant', 'Message on a request closed three days ago.');
do $$ begin
  if private.purge_closed_family_cases(interval '71 hours') < 1 then
    raise exception 'FAIL retention: nothing purged';
  end if;
  if exists (select 1 from public.family_cases where id = current_setting('t.leave')::uuid) then
    raise exception 'FAIL retention: request closed 73 hours ago kept';
  end if;
  if exists (select 1 from public.family_case_messages where case_id = current_setting('t.leave')::uuid)
     or exists (select 1 from public.family_case_events where case_id = current_setting('t.leave')::uuid) then
    raise exception 'FAIL retention: messages or history outlived their request';
  end if;
  if not exists (select 1 from public.family_cases where id = current_setting('t.own')::uuid) then
    raise exception 'FAIL retention: request closed just now deleted';
  end if;
end $$;

-- A short record outlives the request: four facts, no names or text, for 30 days.
do $$ begin
  if not exists (select 1 from private.family_case_records r
                  where r.opened_at is not null and r.closed_at < now() - interval '72 hours'
                    and r.consent = 'not-needed') then
    raise exception 'FAIL records: no record of the deleted request';
  end if;
  if (select array_agg(column_name::text order by column_name) from information_schema.columns
       where table_schema = 'private' and table_name = 'family_case_records')
     <> array['closed_at', 'consent', 'consent_changed_at', 'opened_at', 'reference', 'request_deleted_at'] then
    raise exception 'FAIL records: the record holds more than the agreed facts';
  end if;
end $$;
do $$ begin
  perform private.purge_family_case_records(interval '1 day');
  raise exception 'FAIL records: accepted a period shorter than the request''s own';
exception when others then if sqlerrm not like 'record period under 3 days%' then raise; end if; end $$;
insert into private.family_case_records (reference, opened_at, closed_at, consent)
values ('M20-OLDREC', now() - interval '40 days', now() - interval '31 days', 'confirmed'),
       ('M20-NEWREC', now() - interval '35 days', now() - interval '29 days', 'withdrawn');
do $$ begin
  perform private.purge_family_case_records(interval '30 days');
  if exists (select 1 from private.family_case_records where reference = 'M20-OLDREC') then
    raise exception 'FAIL records: kept a record past 30 days';
  end if;
  if not exists (select 1 from private.family_case_records where reference = 'M20-NEWREC') then
    raise exception 'FAIL records: deleted a record before 30 days';
  end if;
end $$;
set local role authenticated;
do $$ begin
  perform 1 from private.family_case_records;
  raise exception 'FAIL records: a signed-in user can read the records';
exception when insufficient_privilege then null; end $$;
reset role;

select 'family access tests passed' as result;

rollback;
