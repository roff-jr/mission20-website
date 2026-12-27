-- Access tests for the applicant portal and case center (0010 to 0012).
--
-- Runs as one transaction and rolls back. Each check raises an exception on
-- failure. Run it with psql, the Supabase SQL editor or the MCP execute_sql tool.
--
-- Cast: A and B applicants, S1 and S2 staff, ADM administrator.

begin;

create function pg_temp.become(p_id text, p_email text default '') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_id, 'email', p_email, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
-- Runs a statement that must fail with the given message.
create function pg_temp.refused(p_sql text, p_message text, p_what text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm not like '%' || p_message || '%' then
      raise exception 'FAIL %: expected "%", got "%"', p_what, p_message, sqlerrm;
    end if;
    return;
  end;
  raise exception 'FAIL %: it was allowed', p_what;
end $$;
create function pg_temp.is(p_got anyelement, p_want anyelement, p_what text) returns void language plpgsql as $$
begin
  if p_got is distinct from p_want then
    raise exception 'FAIL %: got %, wanted %', p_what, p_got, p_want;
  end if;
end $$;
create function pg_temp.form(p_for text, p_request text default gen_random_uuid()::text) returns jsonb language sql as $$
  select jsonb_build_object('request_id', p_request, 'applying_for', p_for, 'relationship', 'Wife',
    'applicant_name', 'Dana Reyes', 'applicant_email', 'a@portal.test', 'applicant_phone', '+1 (555) 010-0199',
    'applicant_country', 'US', 'member_name', 'Luis Reyes', 'branch', 'navy', 'member_country', 'US',
    'service_status', 'active', 'years_of_service', '19', 'rank', 'Chief', 'retirement_status', 'planning',
    'estimated_retirement', '2027-09-30', 'assistance_type', 'eligibility', 'acknowledged', true,
    'situation', 'He reaches twenty years next autumn and we want to understand what happens first.')
$$;
grant execute on all functions in schema pg_temp to anon, authenticated, service_role;

-- 0. Accounts. The team first, so they hear about the applicants. ---------------------------
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', email, '',
       now(), '{}', '{}', now(), now()
from (values
  ('05050505-0000-4000-8000-000000000001', 's1@staff.test'),
  ('05050505-0000-4000-8000-000000000002', 's2@staff.test'),
  ('0d0d0d0d-0000-4000-8000-00000000000d', 'admin@staff.test')
) as t(id, email);
update public.profiles set role = 'staff', display_name = 'Case team ' || right(id::text, 1) where id in
  ('05050505-0000-4000-8000-000000000001', '05050505-0000-4000-8000-000000000002');
update public.profiles set role = 'admin' where id = '0d0d0d0d-0000-4000-8000-00000000000d';

insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', email, '',
       '{}', jsonb_build_object('full_name', name, 'role', 'admin'), now(), now()
from (values
  ('0a0a0a0a-0000-4000-8000-00000000000a', 'A@Portal.test', 'Dana Reyes'),
  ('0b0b0b0b-0000-4000-8000-00000000000b', 'b@portal.test', '<b>Other</b> Person')
) as t(id, email, name);

select pg_temp.is((select count(*) from public.notifications where kind = 'new-applicant'), 0::bigint,
  'nobody is told about an address that is not confirmed');
update auth.users set email_confirmed_at = now() where email in ('A@Portal.test', 'b@portal.test');
select pg_temp.is((select count(*) from public.notifications
  where kind = 'new-applicant' and recipient_id = '0d0d0d0d-0000-4000-8000-00000000000d'), 2::bigint,
  'the administrator hears about two new applicants');
select pg_temp.is((select role from public.profiles where id = '0a0a0a0a-0000-4000-8000-00000000000a'), 'applicant',
  'asking for a role at sign-up does nothing');
select pg_temp.is((select count(distinct account_number) from public.applicant_profiles), 
  (select count(*) from public.applicant_profiles), 'account numbers are unique');
select pg_temp.is((select full_name from public.applicant_profiles where email = 'b@portal.test'), 'bOther/b Person',
  'markup is dropped from names');

-- 1. A applies for a family member. -----------------------------------------------------------
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
do $$
declare r record; r2 record; v_request text := gen_random_uuid()::text;
begin
  select * into r from public.submit_application(pg_temp.form('spouse', v_request));
  perform set_config('t.case', r.case_id::text, true);
  perform set_config('t.ref', r.reference, true);
  if r.reference !~ ('^M20-' || extract(year from now() at time zone 'utc') || '-[0-9]{5}$') then
    raise exception 'FAIL reference looks wrong: %', r.reference;
  end if;
  select * into r2 from public.submit_application(pg_temp.form('spouse', v_request));
  perform pg_temp.is(r2.reference, r.reference, 'the same form sent twice makes one application');
  perform pg_temp.is(r2.is_new, false, 'the second send is not new');
end $$;
select pg_temp.is((select authorization_state from public.cases), 'none', 'a relative''s case has no authorization');
select pg_temp.is((select count(*) from public.notifications where kind = 'application-submitted'), 1::bigint,
  'the applicant is notified once');
select pg_temp.refused($$select public.submit_application(pg_temp.form('spouse') - 'acknowledged')$$,
  'not-acknowledged', 'applying without the acknowledgment');
select pg_temp.refused($$select public.submit_application(jsonb_set(pg_temp.form('spouse'), '{situation}',
  '"His number is 123-45-6789 and we would like some help with retirement."'))$$,
  'applications_no_identifiers', 'a Social Security number in the explanation');

-- Direct writes are refused everywhere.
select pg_temp.refused($$insert into public.case_messages (case_id, sender_kind, sender_name, body)
  values (current_setting('t.case')::uuid, 'admin', 'x', 'x')$$, 'permission denied', 'writing a message directly');
select pg_temp.refused($$update public.cases set status = 'completed'$$, 'permission denied', 'changing a status directly');
select pg_temp.refused($$update public.profiles set role = 'admin'$$, 'permission denied', 'changing their own role');
select pg_temp.refused($$update public.applicant_profiles set account_number = 'M20-A99999'$$, 'permission denied',
  'changing their account number');
select pg_temp.refused($$delete from public.audit_logs$$, 'permission denied', 'deleting the audit log');
select pg_temp.refused($$select token_hash from public.case_authorizations$$, 'permission denied', 'reading a link hash');
select pg_temp.refused($$select private.audit('x-x', 'admin')$$, 'permission denied', 'calling a private function');
select pg_temp.refused($$select private.erase_applicant(auth.uid())$$, 'permission denied', 'calling the eraser');

-- Administrator functions are refused for an applicant, on their own case.
select pg_temp.refused($$select public.set_case_status(current_setting('t.case')::uuid, 'completed')$$, 'not-found',
  'an applicant changing a status');
select pg_temp.refused($$select public.assign_case(current_setting('t.case')::uuid, auth.uid())$$, 'not-found',
  'an applicant assigning a case');
select pg_temp.refused($$select public.add_case_note(current_setting('t.case')::uuid, 'x')$$, 'not-found',
  'an applicant adding a note');
select pg_temp.refused($$select public.send_case_message(current_setting('t.case')::uuid, 'x', 'information-request')$$,
  'not-allowed', 'an applicant sending a team message');
select pg_temp.refused($$select public.case_applicant_email(current_setting('t.case')::uuid)$$, 'not-found',
  'an applicant looking up an address');
select pg_temp.refused($$select public.record_admin_view(null, '0b0b0b0b-0000-4000-8000-00000000000b')$$, 'not-found',
  'an applicant recording a view');
select pg_temp.refused($$select public.complete_case_document(gen_random_uuid(), 'application/pdf', 1, 1)$$,
  'permission denied', 'an applicant finishing a document check');

-- Documents: their own paper is fine; the service member's needs authorization.
do $$ begin
  perform set_config('t.doc', public.begin_case_document(current_setting('t.case')::uuid, 'Marriage certificate',
    'applicant', 'application/pdf', 120000)::text, true);
end $$;
select pg_temp.refused($$select public.begin_case_document(current_setting('t.case')::uuid, 'Service record',
  'service-member', 'application/pdf', 120000)$$, 'authorization-required', 'adding his records before he agrees');
select pg_temp.refused($$select public.begin_case_document(current_setting('t.case')::uuid, 'Sheet', 'applicant',
  'application/zip', 120000)$$, 'not-supported', 'adding a zip file');
select pg_temp.refused($$select public.begin_case_document(current_setting('t.case')::uuid, 'Big', 'applicant',
  'application/pdf', 10485761)$$, 'too-large', 'adding a file over 10 MB');
select pg_temp.is((select mime from public.start_case_document_check(current_setting('t.doc')::uuid)), 'application/pdf',
  'the uploader starts the check');

-- 2. B can see none of it. ----------------------------------------------------------------------
select pg_temp.become('0b0b0b0b-0000-4000-8000-00000000000b', 'b@portal.test');
select pg_temp.is((select count(*) from public.cases), 0::bigint, 'B sees no cases');
select pg_temp.is((select count(*) from public.applications), 0::bigint, 'B sees no applications');
select pg_temp.is((select count(*) from public.service_member_profiles), 0::bigint, 'B sees no service members');
select pg_temp.is((select count(*) from public.case_status_history), 0::bigint, 'B sees no history');
select pg_temp.is((select count(*) from public.case_documents), 0::bigint, 'B sees no documents');
select pg_temp.is((select count(*) from public.applicant_profiles), 1::bigint, 'B sees only their own account');
select pg_temp.is((select count(*) from public.notifications where kind <> 'account-created'), 0::bigint,
  'B sees no one else''s notifications');
select pg_temp.is((select count(*) from public.audit_logs), 0::bigint, 'B sees no audit log');
select pg_temp.is((select count(*) from public.list_conversations('admin')), 0::bigint, 'B asking as an administrator');
select pg_temp.is((select count(*) from public.list_cases()), 0::bigint, 'B listing cases');
select pg_temp.is((select count(*) from public.list_applicants()), 0::bigint, 'B listing applicants');
select pg_temp.refused($$select public.send_case_message(current_setting('t.case')::uuid, 'hello')$$, 'not-found',
  'B writing on A''s case');
select pg_temp.refused($$select public.mark_case_read(current_setting('t.case')::uuid)$$, 'not-found', 'B reading A''s case');
select pg_temp.refused($$select public.open_case_document(current_setting('t.doc')::uuid)$$, 'not-found',
  'B opening A''s document');
select pg_temp.refused($$select public.delete_case_document(current_setting('t.doc')::uuid)$$, 'not-found',
  'B deleting A''s document');
select pg_temp.refused($$select public.begin_case_document(current_setting('t.case')::uuid, 'x', 'applicant',
  'application/pdf', 1)$$, 'not-found', 'B adding to A''s case');
select pg_temp.refused($$select public.request_case_authorization(current_setting('t.case')::uuid, 'x@y.test')$$,
  'not-found', 'B asking for authorization on A''s case');
-- Marking everything read touches only B's own.
select public.mark_notifications_read();

-- 3. The administrator. ------------------------------------------------------------------------------
select pg_temp.become('0d0d0d0d-0000-4000-8000-00000000000d', 'admin@staff.test');
select pg_temp.is((select count(*) from public.notifications where kind = 'new-application' and read_at is null),
  1::bigint, 'the administrator is told about the application');
select pg_temp.is((select total from public.list_cases('reyes')), 1::bigint, 'found by name');
select pg_temp.is((select total from public.list_cases(current_setting('t.ref'))), 1::bigint, 'found by case number');
select pg_temp.is((select count(*) from public.list_cases('100%')), 0::bigint, 'a percent sign is only a character');
select pg_temp.is((select applications from public.list_applicants('a@portal.test')), 1::bigint, 'applicant found by email');
select pg_temp.is((select count(*) from public.list_applicants()), 2::bigint, 'the team is not listed as applicants');
select public.record_admin_view(current_setting('t.case')::uuid);
select public.record_admin_view(current_setting('t.case')::uuid);
select pg_temp.is((select count(*) from public.audit_logs where action = 'case-opened'), 1::bigint,
  'opening a case is recorded once an hour');
select public.send_case_message(current_setting('t.case')::uuid, 'Thank you. Case ' || current_setting('t.ref')
  || ' 3 days ago; call +44 20 7946 0958 123 if needed.');
select public.send_case_message(current_setting('t.case')::uuid, 'Please send his retirement estimate.',
  'information-request', current_date + 7);
select public.add_case_note(current_setting('t.case')::uuid, 'Checked the branch policy.');
select pg_temp.refused($$select public.set_case_status(current_setting('t.case')::uuid, 'approved')$$, 'unknown-status',
  'there is no approved status');
select public.set_case_status(current_setting('t.case')::uuid, 'more-information-required', 'We need one document.');
select pg_temp.refused($$select public.set_case_status(current_setting('t.case')::uuid, 'more-information-required')$$,
  'same-status', 'setting the same status again');

-- 4. A reads and replies. --------------------------------------------------------------------------------
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
select pg_temp.is((select messages from public.my_unread()), 2::bigint, 'A has two unread messages');
select pg_temp.is((select count(*) from public.case_notes), 0::bigint, 'A can''t see internal notes');
select pg_temp.is((select count(*) from public.audit_logs), 0::bigint, 'A can''t see the audit log');
select pg_temp.is((select count(*) from public.case_requests where completed_at is null), 1::bigint, 'A sees what was asked for');
select pg_temp.is((select detail from public.notifications where kind = 'status'), 'more-information-required',
  'A is told about the status');
select public.mark_case_read(current_setting('t.case')::uuid);
select pg_temp.is((select messages from public.my_unread()), 0::bigint, 'reading clears the count');
select public.send_case_message(current_setting('t.case')::uuid, 'Here is what we have.');
select pg_temp.refused($$select public.send_case_message(current_setting('t.case')::uuid, 'card 4111 1111 1111 1111')$$,
  'has-identifier', 'a card number in a message');

-- 5. Staff see unassigned cases and their own. -------------------------------------------------------------
select pg_temp.become('05050505-0000-4000-8000-000000000001', 's1@staff.test');
select pg_temp.is((select count(*) from public.cases), 1::bigint, 'staff see an unassigned case');
select pg_temp.is((select unread from public.list_conversations('admin')), 1::bigint, 'one unread reply');
select pg_temp.is((select kind from public.notifications where case_id is not null order by id desc limit 1), 'reply',
  'a reply is told apart from a first message');
select pg_temp.refused($$select public.assign_case(current_setting('t.case')::uuid,
  '05050505-0000-4000-8000-000000000002')$$, 'not-allowed', 'staff assigning someone else');
select public.assign_case(current_setting('t.case')::uuid, '05050505-0000-4000-8000-000000000001');
select pg_temp.become('05050505-0000-4000-8000-000000000002', 's2@staff.test');
select pg_temp.is((select count(*) from public.cases), 0::bigint, 'other staff no longer see it');
select pg_temp.is((select count(*) from public.case_messages), 0::bigint, 'or its messages');
select pg_temp.is((select count(*) from public.list_applicants()), 0::bigint, 'or the applicant');
select pg_temp.refused($$select public.add_case_note(current_setting('t.case')::uuid, 'x')$$, 'not-found',
  'other staff adding a note');

-- 6. The service member's authorization. ----------------------------------------------------------------------
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
select pg_temp.is((select assigned_name from public.cases), 'Case team 1', 'A sees who has the case');
-- Whoever asks is handed the link, so the applicant must not be able to: they could agree in his name.
select pg_temp.refused($$select public.request_case_authorization(current_setting('t.case')::uuid, 'luis@portal.test')$$,
  'not-found', 'A asking for the link themselves');
select pg_temp.refused($$select public.mark_authorization_emailed(current_setting('t.case')::uuid)$$,
  'not-found', 'A marking a request as emailed');
select pg_temp.become('05050505-0000-4000-8000-000000000001', 's1@staff.test');
select pg_temp.refused($$select public.request_case_authorization(current_setting('t.case')::uuid, 'A@portal.test')$$,
  'email-is-applicant', 'sending the link to the applicant');
do $$ begin
  perform set_config('t.token', public.request_case_authorization(current_setting('t.case')::uuid, 'luis@portal.test'), true);
end $$;
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
select pg_temp.is((select count(*) from public.case_authorizations), 0::bigint, 'A can''t read the request');
select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('role', 'anon', true);
select pg_temp.refused($$select * from public.cases$$, 'permission denied', 'a signed-out visitor reading cases');
select pg_temp.refused($$select public.list_cases()$$, 'permission denied', 'a signed-out visitor listing cases');
select pg_temp.is((select count(*) from public.authorization_details('nope')), 0::bigint, 'a made-up link');
select pg_temp.is((select state from public.authorization_details(current_setting('t.token'))), 'open', 'the real link');
select pg_temp.refused($$select public.answer_case_authorization(current_setting('t.token'), 'confirmed')$$,
  'name-required', 'agreeing without a name');
select public.answer_case_authorization(current_setting('t.token'), 'confirmed', 'Luis Reyes');
select pg_temp.refused($$select public.answer_case_authorization(current_setting('t.token'), 'declined')$$,
  'already-answered', 'answering twice');

select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
do $$ begin
  perform set_config('t.doc2', public.begin_case_document(current_setting('t.case')::uuid, 'Service record',
    'service-member', 'image/png', 5000)::text, true);
end $$;
select public.start_case_document_check(current_setting('t.doc2')::uuid);

-- The server finishes the checks.
select set_config('request.jwt.claims', '{"role":"service_role"}', true), set_config('role', 'service_role', true);
select public.complete_case_document(current_setting('t.doc')::uuid, 'application/pdf', 90000, 2);
select public.complete_case_document(current_setting('t.doc2')::uuid, 'image/jpeg', 4000, 1);

select pg_temp.become('05050505-0000-4000-8000-000000000001', 's1@staff.test');
select pg_temp.is((select count(*) from public.notifications where kind = 'document'), 2::bigint, 'staff are told about documents');
select pg_temp.is((select public.open_case_document(current_setting('t.doc')::uuid)),
  current_setting('t.case') || '/' || current_setting('t.doc') || '.pdf', 'staff open a document');
select pg_temp.is((select count(*) from public.audit_logs where action = 'document-opened'), 1::bigint, 'which is recorded');
select pg_temp.is((select signed_name from public.case_authorizations where answer = 'confirmed'), 'Luis Reyes',
  'staff see who agreed');

-- He changes his mind: his record goes, the applicant's paper stays.
select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('role', 'anon', true);
select public.answer_case_authorization(current_setting('t.token'), 'withdrawn');
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
select pg_temp.is((select string_agg(label, ',') from public.case_documents), 'Marriage certificate', 'only A''s paper is left');
select pg_temp.is((select authorization_state from public.cases), 'withdrawn', 'and the case says so');

-- 7. Closing. ----------------------------------------------------------------------------------------------------
select pg_temp.become('05050505-0000-4000-8000-000000000001', 's1@staff.test');
select public.set_case_status(current_setting('t.case')::uuid, 'closed');
select pg_temp.is((select count(*) from public.case_requests where completed_at is null), 0::bigint, 'nothing is left open');
select pg_temp.become('0a0a0a0a-0000-4000-8000-00000000000a', 'a@portal.test');
select pg_temp.refused($$select public.send_case_message(current_setting('t.case')::uuid, 'One more thing')$$,
  'case-closed', 'writing on a closed case');
select pg_temp.is((select count(*) from public.case_status_history), 3::bigint, 'the history has every status');

-- 8. A staff member who applies is an applicant on that case. -------------------------------------------------------
select pg_temp.become('0d0d0d0d-0000-4000-8000-00000000000d', 'admin@staff.test');
do $$ declare r record; begin
  select * into r from public.submit_application(pg_temp.form('self'));
  perform set_config('t.own', r.case_id::text, true);
  perform pg_temp.is((select authorization_state from public.cases where id = r.case_id), 'not-needed',
    'applying for yourself needs no authorization');
end $$;
select pg_temp.refused($$select public.set_case_status(current_setting('t.own')::uuid, 'completed')$$, 'not-found',
  'working on your own case');
select pg_temp.is((select count(*) from public.list_cases() where case_id = current_setting('t.own')::uuid), 0::bigint,
  'your own case is not in your queue');

-- 9. Two cases in a year count up without a gap. ---------------------------------------------------------------------
reset role;
select pg_temp.is((select max(right(reference, 5)::int) from public.cases), 2, 'references count up');

-- 10. Erasing a person on request. --------------------------------------------------------------------------------------
select private.erase_applicant('0a0a0a0a-0000-4000-8000-00000000000a');
select pg_temp.is((select count(*) from auth.users where email = 'A@Portal.test'), 0::bigint, 'the account is gone');
select pg_temp.is((select count(*) from private.storage_deletions where path like current_setting('t.case') || '%') >= 6,
  true, 'their files are queued for deletion');
select pg_temp.is((select count(*) from public.audit_logs where actor_name = 'Dana Reyes'), 0::bigint, 'their name is gone too');

select 'applicant portal: all checks passed' as result;
rollback;
