-- Applicant portal and case center.
--
-- How access works (the same shape as the family cases in 0002):
-- - Signed-in people READ through row level security. An applicant sees their
--   own account, applications, cases and messages. An administrator ('admin')
--   sees every case; 'staff' see unassigned cases and the ones assigned to them.
-- - Every WRITE goes through a function below. Each one checks who is calling.
--   Nobody signed in can insert, update or delete a row directly.
-- - The anonymous role can call two functions: the ones a service member uses
--   to answer an authorization link they were emailed.
--
-- Statuses are MISSION 20's own support statuses. None of them is a military
-- status and none of them means that anything was approved.
--
-- Records here are kept. Nothing purges them on a schedule (the family_*
-- tables from 0002 keep their own, separate rules). private.erase_applicant
-- removes one person's records on request, from SQL only.

-- 1. Helpers -------------------------------------------------------------------------------

create function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = (select auth.uid())
$$;

-- Social Security, card or account numbers. Case references and phone numbers
-- written with a + are taken out first, so quoting either one is fine.
create function private.has_identifier(p_text text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select t ~ '(^|[^0-9])[0-9]{3}[- ]?[0-9]{2}[- ]?[0-9]{4}([^0-9]|$)' or t ~ '([0-9][ -]?){12,}'
  from (select pg_catalog.regexp_replace(
    coalesce(p_text, ''), 'M20-[0-9]{4}-[0-9]+|\+[0-9][0-9 ().-]{6,20}', ' ', 'gi') as t) s
$$;

create function private.is_email(p_text text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select p_text is not null and char_length(p_text) <= 200
     and p_text ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
$$;

-- 2. Applicants ----------------------------------------------------------------------------

create sequence private.applicant_account_seq;

create table public.applicant_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  account_number text not null unique check (account_number ~ '^M20-A[0-9]{5,}$'),
  full_name text check (full_name is null or char_length(full_name) between 1 and 100),
  email text not null,
  phone text check (phone is null or phone ~ '^\+?[0-9 ().-]{7,25}$'),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  created_at timestamptz not null default now(),
  -- When the person proved the email address is theirs.
  confirmed_at timestamptz,
  updated_at timestamptz not null default now()
);
comment on table public.applicant_profiles is
  'One row per account: the person''s own details and their account number. Roles live in profiles.';
create index applicant_profiles_created_idx on public.applicant_profiles (created_at desc);

-- 3. Applications and the service members they are about --------------------------------------

create table public.service_member_profiles (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicant_profiles (id) on delete restrict,
  full_name text not null check (char_length(full_name) between 2 and 100),
  branch text not null check (branch in
    ('army', 'navy', 'air-force', 'marine-corps', 'space-force', 'coast-guard',
     'army-national-guard', 'air-national-guard', 'other', 'not-sure')),
  -- For 'other': the name of the force, in the applicant's words.
  branch_other text check (branch_other is null or char_length(branch_other) between 2 and 80),
  country text not null check (country ~ '^[A-Z]{2}$'),
  service_status text not null check (service_status in
    ('active', 'reserve-guard', 'retired', 'separated', 'deceased', 'not-sure')),
  years_of_service smallint not null check (years_of_service between 0 and 60),
  rank text check (rank is null or char_length(rank) between 1 and 60),
  retirement_status text not null check (retirement_status in
    ('not-started', 'planning', 'request-submitted', 'date-set', 'retired', 'not-sure')),
  estimated_retirement date,
  created_at timestamptz not null default now(),
  constraint service_member_branch_named check ((branch = 'other') = (branch_other is not null)),
  constraint service_member_no_identifiers check (
    not private.has_identifier(full_name) and not private.has_identifier(branch_other) and not private.has_identifier(rank))
);
create index service_member_profiles_applicant_idx on public.service_member_profiles (applicant_id);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicant_profiles (id) on delete restrict,
  service_member_id uuid not null unique references public.service_member_profiles (id) on delete restrict,
  -- Sent by the form. The same form sent twice makes one application.
  request_id uuid not null,
  applying_for text not null check (applying_for in
    ('self', 'spouse', 'parent', 'child', 'other-family', 'other')),
  relationship text not null check (char_length(relationship) between 1 and 60),
  applicant_name text not null check (char_length(applicant_name) between 2 and 100),
  applicant_email text not null check (private.is_email(applicant_email)),
  applicant_phone text not null check (applicant_phone ~ '^\+?[0-9 ().-]{7,25}$'),
  applicant_country text not null check (applicant_country ~ '^[A-Z]{2}$'),
  assistance_type text not null check (assistance_type in
    ('retirement-information', 'eligibility', 'benefits', 'financial-planning',
     'survivor-family', 'transition', 'other')),
  situation text not null check (char_length(situation) between 30 and 5000),
  -- The person confirmed that this is not an official military application and
  -- gives nobody access to military records.
  acknowledged_at timestamptz not null default now(),
  submitted_at timestamptz not null default now(),
  unique (applicant_id, request_id),
  constraint applications_no_identifiers check (
    not private.has_identifier(situation) and not private.has_identifier(relationship)
    and not private.has_identifier(applicant_name))
);

-- 4. Cases -------------------------------------------------------------------------------------

-- One row per year. Taking the next number locks the row, so references are
-- unique and have no gaps.
create table private.case_counters (
  year integer primary key,
  last integer not null
);
revoke all on private.case_counters from public, anon, authenticated;

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^M20-[0-9]{4}-[0-9]{5,}$'),
  application_id uuid not null unique references public.applications (id) on delete restrict,
  applicant_id uuid not null references public.applicant_profiles (id) on delete restrict,
  status text not null default 'submitted' check (status in
    ('submitted', 'under-review', 'more-information-required', 'consultation-pending',
     'in-progress', 'completed', 'closed')),
  status_changed_at timestamptz not null default now(),
  assigned_to uuid references auth.users (id) on delete set null,
  -- The assignee's chosen display name, which the applicant sees.
  assigned_name text check (assigned_name is null or char_length(assigned_name) between 1 and 60),
  next_steps text check (next_steps is null or char_length(next_steps) between 1 and 1000),
  -- Whether the service member has agreed to MISSION 20 handling their
  -- records or speaking to an authority for them.
  authorization_state text not null check (authorization_state in
    ('not-needed', 'none', 'pending', 'confirmed', 'declined', 'withdrawn')),
  authorization_expires_at timestamptz,
  latest_kind text not null default 'submitted' check (latest_kind in
    ('submitted', 'status', 'admin-message', 'applicant-message', 'information-request',
     'document', 'authorization', 'assigned', 'next-steps')),
  latest_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint cases_no_identifiers check (not private.has_identifier(next_steps))
);
create index cases_applicant_idx on public.cases (applicant_id, created_at desc);
create index cases_assigned_idx on public.cases (assigned_to);
create index cases_status_idx on public.cases (status, latest_at desc);

create table public.case_status_history (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases (id) on delete cascade,
  from_status text,
  to_status text not null,
  -- Shown to the applicant.
  note text check (note is null or char_length(note) between 1 and 1000),
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint case_status_history_no_identifiers check (not private.has_identifier(note))
);
create index case_status_history_case_idx on public.case_status_history (case_id, created_at);

create table public.case_messages (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases (id) on delete cascade,
  sender_id uuid references auth.users (id) on delete set null,
  sender_kind text not null check (sender_kind in ('applicant', 'admin')),
  sender_name text not null check (char_length(sender_name) between 1 and 100),
  kind text not null default 'message' check (kind in ('message', 'update', 'information-request')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  -- When the other side first opened it.
  read_at timestamptz,
  constraint case_messages_kind check (kind = 'message' or sender_kind = 'admin'),
  constraint case_messages_no_identifiers check (not private.has_identifier(body))
);
create index case_messages_case_idx on public.case_messages (case_id, id);
create index case_messages_unread_idx on public.case_messages (case_id, sender_kind) where read_at is null;
create index case_messages_sender_idx on public.case_messages (sender_id, created_at);

-- Follow-up requests: things the team has asked the applicant for.
create table public.case_requests (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases (id) on delete cascade,
  message_id bigint references public.case_messages (id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  due_on date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  completed_by uuid references auth.users (id) on delete set null,
  constraint case_requests_no_identifiers check (not private.has_identifier(body))
);
create index case_requests_case_idx on public.case_requests (case_id, created_at);
create index case_requests_open_idx on public.case_requests (due_on) where completed_at is null;

create table public.case_notes (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  author_name text not null check (char_length(author_name) between 1 and 100),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  constraint case_notes_no_identifiers check (not private.has_identifier(body))
);
comment on table public.case_notes is 'Internal notes. Applicants can never read these.';
create index case_notes_case_idx on public.case_notes (case_id, created_at);

-- Each time the service member is asked, or an administrator records written
-- authority they have seen. Only a hash of the link is kept.
create table public.case_authorizations (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases (id) on delete cascade,
  member_email text check (member_email is null or private.is_email(member_email)),
  token_hash text unique check (token_hash is null or token_hash ~ '^[0-9a-f]{64}$'),
  requested_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  emailed_at timestamptz,
  expires_at timestamptz,
  answer text check (answer is null or answer in ('confirmed', 'declined')),
  answered_at timestamptz,
  signed_name text check (signed_name is null or char_length(signed_name) between 2 and 100),
  withdrawn_at timestamptz,
  -- For authority an administrator recorded by hand, such as a power of attorney.
  basis text check (basis is null or char_length(basis) between 5 and 500),
  constraint case_authorizations_source check ((token_hash is null) = (basis is not null)),
  constraint case_authorizations_no_identifiers check (not private.has_identifier(basis))
);
create index case_authorizations_case_idx on public.case_authorizations (case_id, created_at desc);

-- 5. Notifications and the audit log --------------------------------------------------------------

create table public.notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  audience text not null check (audience in ('applicant', 'admin')),
  kind text not null check (kind in
    ('account-created', 'application-submitted', 'message', 'reply', 'information-request',
     'status', 'document', 'document-removed', 'authorization', 'assigned',
     'new-applicant', 'new-application')),
  case_id uuid references public.cases (id) on delete cascade,
  reference text,
  -- One short fact the wording needs: a status, a person's name, a document's label.
  detail text check (detail is null or char_length(detail) <= 120),
  subject_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_recipient_idx on public.notifications (recipient_id, id desc);
create index notifications_unread_idx on public.notifications (recipient_id) where read_at is null;

create table public.audit_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid references auth.users (id) on delete set null,
  actor_kind text not null check (actor_kind in ('applicant', 'admin', 'service-member', 'system')),
  actor_name text,
  action text not null check (action ~ '^[a-z-]{3,40}$'),
  case_id uuid references public.cases (id) on delete set null,
  reference text,
  subject_id uuid references auth.users (id) on delete set null,
  detail text check (detail is null or char_length(detail) <= 200)
);
comment on table public.audit_logs is 'Append only. Written by the functions in this file, never by a person.';
create index audit_logs_case_idx on public.audit_logs (case_id, id desc);
create index audit_logs_recent_idx on public.audit_logs (id desc);

-- 6. Who can see a case -------------------------------------------------------------------------------

-- 'applicant' for the person who applied; 'admin' for an administrator, or for
-- staff when the case is unassigned or theirs; otherwise null. The applicant
-- comes first: a staff member who applied can't work on their own case.
create function private.case_access(p_case_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when c.applicant_id = u.uid then 'applicant'
    when p.role = 'admin' then 'admin'
    when p.role = 'staff' and (c.assigned_to is null or c.assigned_to = u.uid) then 'admin'
  end
  from public.cases c
  cross join (select auth.uid() as uid) u
  left join public.profiles p on p.id = u.uid
  where c.id = p_case_id
$$;

-- The name a person goes by in the portal.
create function private.portal_name(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when p.role in ('staff', 'admin') then coalesce(p.display_name, 'MISSION 20 team')
              else coalesce(a.full_name, 'Applicant') end
  from public.profiles p left join public.applicant_profiles a on a.id = p.id
  where p.id = p_user
$$;

create function private.audit(
  p_action text, p_kind text, p_case_id uuid default null, p_subject uuid default null,
  p_detail text default null, p_name text default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_logs (actor_id, actor_kind, actor_name, action, case_id, reference, subject_id, detail)
  values (auth.uid(), p_kind, coalesce(p_name, private.portal_name(auth.uid())), p_action, p_case_id,
          (select c.reference from public.cases c where c.id = p_case_id), p_subject, left(p_detail, 200))
$$;

create function private.notify_applicant(p_kind text, p_case_id uuid, p_detail text default null) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (recipient_id, audience, kind, case_id, reference, detail)
  select c.applicant_id, 'applicant', p_kind, c.id, c.reference, left(p_detail, 120)
    from public.cases c where c.id = p_case_id
$$;

-- Everyone who may work on the case: administrators, the assignee, and all
-- staff while it is unassigned. Never the applicant, even if they are staff.
create function private.notify_admins(
  p_kind text, p_case_id uuid default null, p_detail text default null, p_subject uuid default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (recipient_id, audience, kind, case_id, reference, detail, subject_id)
  select p.id, 'admin', p_kind, c.id, c.reference, left(p_detail, 120), p_subject
    from public.profiles p
    left join public.cases c on c.id = p_case_id
   where p.role in ('staff', 'admin')
     and p.id is distinct from auth.uid()
     and p.id is distinct from p_subject
     and p.id is distinct from c.applicant_id
     and (p.role = 'admin' or (c.id is not null and (c.assigned_to is null or c.assigned_to = p.id)))
$$;

-- 7. New accounts --------------------------------------------------------------------------------------

-- The name typed when registering. These triggers run inside Supabase Auth's
-- own transaction, so they must never fail on odd input: anything unusable is
-- dropped instead.
create function private.registered_name(p_meta jsonb) returns text
language sql immutable set search_path = '' as $$
  select nullif(btrim(left(regexp_replace(coalesce(p_meta ->> 'full_name', ''), '[[:cntrl:]<>]', '', 'g'), 100)), '')
$$;

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.applicant_profiles (id, account_number, full_name, email, confirmed_at)
  values (new.id, 'M20-A' || lpad(nextval('private.applicant_account_seq')::text, 5, '0'),
          private.registered_name(new.raw_user_meta_data), lower(coalesce(new.email, '')), new.email_confirmed_at)
  on conflict (id) do nothing;
  if new.email_confirmed_at is not null then
    perform private.welcome_applicant(new.id);
  end if;
  return new;
end $$;

create function private.welcome_applicant(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (recipient_id, audience, kind, detail)
  select p_user, 'applicant', 'account-created', a.account_number
    from public.applicant_profiles a where a.id = p_user;
  perform private.notify_admins('new-applicant', null,
    (select coalesce(a.full_name, a.account_number) from public.applicant_profiles a where a.id = p_user), p_user);
  insert into public.audit_logs (actor_id, actor_kind, actor_name, action, subject_id)
  values (p_user, 'applicant', private.portal_name(p_user), 'account-confirmed', p_user);
end $$;

create function private.handle_user_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.applicant_profiles
     set email = lower(coalesce(new.email, '')), confirmed_at = coalesce(confirmed_at, new.email_confirmed_at)
   where id = new.id;
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    -- Someone may have registered twice before confirming. The last name counts.
    update public.applicant_profiles
       set full_name = coalesce(private.registered_name(new.raw_user_meta_data), full_name)
     where id = new.id;
    perform private.welcome_applicant(new.id);
  end if;
  return new;
end $$;

create trigger on_auth_user_updated
  after update of email, email_confirmed_at on auth.users
  for each row execute function private.handle_user_update();

-- Accounts that existed before this migration.
insert into public.applicant_profiles (id, account_number, email, created_at, confirmed_at)
select u.id, 'M20-A' || lpad(nextval('private.applicant_account_seq')::text, 5, '0'),
       lower(coalesce(u.email, '')), u.created_at, u.email_confirmed_at
  from auth.users u order by u.created_at
on conflict (id) do nothing;

-- 8. Row level security: reads only ----------------------------------------------------------------------

alter table public.applicant_profiles enable row level security;
alter table public.service_member_profiles enable row level security;
alter table public.applications enable row level security;
alter table public.cases enable row level security;
alter table public.case_status_history enable row level security;
alter table public.case_messages enable row level security;
alter table public.case_requests enable row level security;
alter table public.case_notes enable row level security;
alter table public.case_authorizations enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

grant select on public.applicant_profiles, public.service_member_profiles, public.applications, public.cases,
  public.case_status_history, public.case_messages, public.case_requests, public.case_notes,
  public.notifications, public.audit_logs to authenticated;
-- Everything except the hash of the link.
grant select (id, case_id, member_email, created_at, emailed_at, expires_at, answer, answered_at,
              signed_name, withdrawn_at, basis) on public.case_authorizations to authenticated;

-- Written out rather than calling case_access once per row, so lists stay fast.
create policy cases_read on public.cases for select to authenticated
  using (applicant_id = (select auth.uid())
         or (select private.my_role()) = 'admin'
         or ((select private.my_role()) = 'staff'
             and (assigned_to is null or assigned_to = (select auth.uid()))));

-- These follow the case: if you can see it, you can see its parts.
create policy applications_read on public.applications for select to authenticated
  using (exists (select 1 from public.cases c where c.application_id = applications.id));
create policy service_members_read on public.service_member_profiles for select to authenticated
  using (exists (select 1 from public.applications a where a.service_member_id = service_member_profiles.id));
create policy case_status_history_read on public.case_status_history for select to authenticated
  using (exists (select 1 from public.cases c where c.id = case_id));
create policy case_messages_read on public.case_messages for select to authenticated
  using (exists (select 1 from public.cases c where c.id = case_id));
create policy case_requests_read on public.case_requests for select to authenticated
  using (exists (select 1 from public.cases c where c.id = case_id));

-- Administrators only, and never on a case they opened themselves.
create policy case_notes_read on public.case_notes for select to authenticated
  using (private.case_access(case_id) = 'admin');
create policy case_authorizations_read on public.case_authorizations for select to authenticated
  using (private.case_access(case_id) = 'admin');
create policy audit_logs_read on public.audit_logs for select to authenticated
  using ((case_id is null and (select private.my_role()) = 'admin') or private.case_access(case_id) = 'admin');

create policy applicant_profiles_read on public.applicant_profiles for select to authenticated
  using (id = (select auth.uid())
         or (select private.my_role()) = 'admin'
         or ((select private.my_role()) = 'staff'
             and exists (select 1 from public.cases c where c.applicant_id = applicant_profiles.id)));

-- Someone who leaves the team stops seeing what they were told as a member of it.
create policy notifications_read on public.notifications for select to authenticated
  using (recipient_id = (select auth.uid()) and (audience = 'applicant' or (select private.is_staff())));

-- 9. Writes: the applicant's own account --------------------------------------------------------------------

create function public.update_my_profile(p_full_name text, p_phone text, p_country text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  update public.applicant_profiles
     set full_name = btrim(p_full_name), phone = nullif(btrim(coalesce(p_phone, '')), ''),
         country = nullif(btrim(coalesce(p_country, '')), ''), updated_at = now()
   where id = auth.uid();
  perform private.audit('profile-updated',
    case when private.is_staff() then 'admin' else 'applicant' end, null, auth.uid());
end $$;

-- The name staff put on replies. Applicants see it.
create function public.update_my_display_name(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_staff() then
    raise exception 'not-found';
  end if;
  update public.profiles set display_name = nullif(btrim(coalesce(p_name, '')), '') where id = auth.uid();
  update public.cases set assigned_name = private.portal_name(auth.uid()) where assigned_to = auth.uid();
  perform private.audit('display-name-changed', 'admin');
end $$;

-- For events that happen in Supabase Auth, which this database can't see happen.
create function public.record_account_event(p_event text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  if p_event not in ('password-changed', 'password-reset') then
    raise exception 'unknown-event';
  end if;
  perform private.audit(p_event, case when private.is_staff() then 'admin' else 'applicant' end, null, auth.uid());
end $$;

-- 10. Writes: applying ----------------------------------------------------------------------------------------

create function public.submit_application(p jsonb) returns table (case_id uuid, reference text, is_new boolean)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_request uuid := (p ->> 'request_id')::uuid;
  v_for text := p ->> 'applying_for';
  v_year integer := extract(year from now() at time zone 'utc')::integer;
  v_number integer;
  v_member uuid;
  v_application uuid;
  v_case uuid;
  v_ref text;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  -- One application at a time per person, so the checks below can't race.
  perform 1 from public.applicant_profiles a where a.id = v_uid for update;
  if not found then
    raise exception 'not-found';
  end if;

  select c.id, c.reference into v_case, v_ref
    from public.applications a join public.cases c on c.application_id = a.id
   where a.applicant_id = v_uid and a.request_id = v_request;
  if found then
    return query select v_case, v_ref, false;
    return;
  end if;

  if (p ->> 'acknowledged') is distinct from 'true' then
    raise exception 'not-acknowledged';
  end if;
  if (select count(*) from public.applications a
       where a.applicant_id = v_uid and a.submitted_at > now() - interval '1 day') >= 5
     or (select count(*) from public.cases c
          where c.applicant_id = v_uid and c.status not in ('completed', 'closed')) >= 10 then
    raise exception 'too-many-applications';
  end if;

  insert into public.service_member_profiles
    (applicant_id, full_name, branch, branch_other, country, service_status, years_of_service,
     rank, retirement_status, estimated_retirement)
  values
    (v_uid, btrim(p ->> 'member_name'), p ->> 'branch', nullif(btrim(coalesce(p ->> 'branch_other', '')), ''),
     p ->> 'member_country', p ->> 'service_status', (p ->> 'years_of_service')::smallint,
     nullif(btrim(coalesce(p ->> 'rank', '')), ''), p ->> 'retirement_status',
     nullif(p ->> 'estimated_retirement', '')::date)
  returning id into v_member;

  insert into public.applications
    (applicant_id, service_member_id, request_id, applying_for, relationship, applicant_name,
     applicant_email, applicant_phone, applicant_country, assistance_type, situation)
  values
    (v_uid, v_member, v_request, v_for, case when v_for = 'self' then 'Self' else btrim(p ->> 'relationship') end,
     btrim(p ->> 'applicant_name'), lower(btrim(p ->> 'applicant_email')), btrim(p ->> 'applicant_phone'),
     p ->> 'applicant_country', p ->> 'assistance_type', btrim(p ->> 'situation'))
  returning id into v_application;

  insert into private.case_counters as n (year, last) values (v_year, 1)
  on conflict (year) do update set last = n.last + 1
  returning n.last into v_number;
  v_ref := 'M20-' || v_year || '-' ||
           case when v_number < 100000 then lpad(v_number::text, 5, '0') else v_number::text end;

  insert into public.cases (reference, application_id, applicant_id, authorization_state)
  values (v_ref, v_application, v_uid, case when v_for = 'self' then 'not-needed' else 'none' end)
  returning id into v_case;
  insert into public.case_status_history (case_id, to_status, changed_by) values (v_case, 'submitted', v_uid);

  -- Fill in anything the profile was missing.
  update public.applicant_profiles a
     set full_name = coalesce(a.full_name, btrim(p ->> 'applicant_name')),
         phone = coalesce(a.phone, btrim(p ->> 'applicant_phone')),
         country = coalesce(a.country, p ->> 'applicant_country')
   where a.id = v_uid;

  perform private.notify_applicant('application-submitted', v_case);
  perform private.notify_admins('new-application', v_case, btrim(p ->> 'applicant_name'));
  perform private.audit('application-submitted', 'applicant', v_case, v_uid, p ->> 'assistance_type');
  return query select v_case, v_ref, true;
end $$;

-- 11. Writes: messages ------------------------------------------------------------------------------------------

create function public.send_case_message(
  p_case_id uuid, p_body text, p_kind text default 'message', p_due_on date default null
) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_access text := private.case_access(p_case_id);
  v_case public.cases;
  v_body text := btrim(coalesce(p_body, ''));
  v_last text;
  v_id bigint;
begin
  if v_access is null then
    raise exception 'not-found';
  end if;
  if char_length(v_body) not between 1 and 4000 then
    raise exception 'message-length';
  end if;
  if private.has_identifier(v_body) then
    raise exception 'has-identifier';
  end if;
  if p_kind not in ('message', 'update', 'information-request')
     or (v_access = 'applicant' and p_kind <> 'message') then
    raise exception 'not-allowed' using errcode = '42501';
  end if;
  select * into v_case from public.cases where id = p_case_id for update;
  if v_case.status = 'closed' then
    raise exception 'case-closed';
  end if;
  if v_access = 'applicant' and (select count(*) from public.case_messages m
       where m.sender_id = v_uid and m.created_at > now() - interval '1 hour') >= 40 then
    raise exception 'too-many-messages';
  end if;

  select m.sender_kind into v_last from public.case_messages m where m.case_id = p_case_id order by m.id desc limit 1;
  insert into public.case_messages (case_id, sender_id, sender_kind, sender_name, kind, body)
  values (p_case_id, v_uid, v_access,
          case when v_access = 'applicant'
               then (select a.applicant_name from public.applications a where a.id = v_case.application_id)
               else private.portal_name(v_uid) end,
          p_kind, v_body)
  returning id into v_id;

  if p_kind = 'information-request' then
    insert into public.case_requests (case_id, message_id, body, due_on, created_by)
    values (p_case_id, v_id, v_body, p_due_on, v_uid);
  end if;
  update public.cases
     set latest_at = now(),
         latest_kind = case when v_access = 'applicant' then 'applicant-message'
                            when p_kind = 'information-request' then 'information-request'
                            else 'admin-message' end
   where id = p_case_id;

  if v_access = 'applicant' then
    perform private.notify_admins(case when v_last = 'admin' then 'reply' else 'message' end, p_case_id,
      (select a.applicant_name from public.applications a where a.id = v_case.application_id));
    perform private.audit('message-sent', 'applicant', p_case_id);
  else
    perform private.notify_applicant(case when p_kind = 'information-request' then p_kind else 'message' end, p_case_id);
    perform private.audit(case when p_kind = 'information-request' then 'information-requested' else 'message-sent' end,
                          'admin', p_case_id);
  end if;
  return v_id;
end $$;

-- Marks the other side's messages read, and the notifications about them.
-- One administrator reading counts for the team.
create function public.mark_case_read(p_case_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_access text := private.case_access(p_case_id);
begin
  if v_access is null then
    raise exception 'not-found';
  end if;
  update public.case_messages set read_at = now()
   where case_id = p_case_id and read_at is null
     and sender_kind = case when v_access = 'applicant' then 'admin' else 'applicant' end;
  update public.notifications set read_at = now()
   where recipient_id = auth.uid() and case_id = p_case_id and read_at is null
     and kind in ('message', 'reply', 'information-request');
end $$;

-- Null marks everything the caller has.
create function public.mark_notifications_read(p_ids bigint[] default null) returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now()
   where recipient_id = auth.uid() and read_at is null and (p_ids is null or id = any(p_ids))
$$;

-- 12. Writes: working a case ---------------------------------------------------------------------------------------

create function private.require_admin(p_case_id uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.case_access(p_case_id) is distinct from 'admin' then
    raise exception 'not-found';
  end if;
end $$;

create function public.set_case_status(p_case_id uuid, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  perform private.require_admin(p_case_id);
  select status into v_old from public.cases where id = p_case_id for update;
  if p_status is null or p_status not in
     ('under-review', 'more-information-required', 'consultation-pending', 'in-progress', 'completed', 'closed') then
    raise exception 'unknown-status';
  end if;
  if v_old = p_status then
    raise exception 'same-status';
  end if;
  update public.cases
     set status = p_status, status_changed_at = now(), latest_kind = 'status', latest_at = now()
   where id = p_case_id;
  insert into public.case_status_history (case_id, from_status, to_status, note, changed_by)
  values (p_case_id, v_old, p_status, v_note, auth.uid());
  -- Closing a case closes what was still being asked for.
  if p_status = 'closed' then
    update public.case_requests set completed_at = now(), completed_by = auth.uid()
     where case_id = p_case_id and completed_at is null;
  end if;
  perform private.notify_applicant('status', p_case_id, p_status);
  perform private.audit('status-changed', 'admin', p_case_id, null, v_old || ' to ' || p_status);
end $$;

-- An administrator can assign anyone on the team. Staff can take an
-- unassigned case or hand back their own.
create function public.assign_case(p_case_id uuid, p_assignee uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.cases;
begin
  perform private.require_admin(p_case_id);
  select * into v_case from public.cases where id = p_case_id for update;
  if private.my_role() <> 'admin' and p_assignee is not null and p_assignee <> v_uid then
    raise exception 'not-allowed' using errcode = '42501';
  end if;
  if p_assignee is not null and (p_assignee = v_case.applicant_id or not exists
       (select 1 from public.profiles where id = p_assignee and role in ('staff', 'admin'))) then
    raise exception 'unknown-assignee';
  end if;
  if v_case.assigned_to is not distinct from p_assignee then
    return;
  end if;
  update public.cases
     set assigned_to = p_assignee, assigned_name = private.portal_name(p_assignee),
         latest_kind = 'assigned', latest_at = now()
   where id = p_case_id;
  if p_assignee is not null and p_assignee <> v_uid then
    insert into public.notifications (recipient_id, audience, kind, case_id, reference)
    values (p_assignee, 'admin', 'assigned', p_case_id, v_case.reference);
  end if;
  perform private.audit(case when p_assignee is null then 'case-unassigned' else 'case-assigned' end,
                        'admin', p_case_id, p_assignee, private.portal_name(p_assignee));
end $$;

create function public.set_case_next_steps(p_case_id uuid, p_next_steps text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin(p_case_id);
  update public.cases
     set next_steps = nullif(btrim(coalesce(p_next_steps, '')), ''), latest_kind = 'next-steps', latest_at = now()
   where id = p_case_id;
  perform private.audit('next-steps-updated', 'admin', p_case_id);
end $$;

create function public.add_case_note(p_case_id uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin(p_case_id);
  insert into public.case_notes (case_id, author_id, author_name, body)
  values (p_case_id, auth.uid(), private.portal_name(auth.uid()), btrim(coalesce(p_body, '')));
  perform private.audit('note-added', 'admin', p_case_id);
end $$;

create function public.set_case_request_done(p_id bigint, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_case uuid;
begin
  select case_id into v_case from public.case_requests where id = p_id for update;
  if not found then
    raise exception 'not-found';
  end if;
  perform private.require_admin(v_case);
  update public.case_requests
     set completed_at = case when p_done then now() end, completed_by = case when p_done then auth.uid() end
   where id = p_id;
  perform private.audit(case when p_done then 'follow-up-completed' else 'follow-up-reopened' end, 'admin', v_case);
end $$;

-- Opening a record is itself recorded, at most once an hour for each
-- administrator and record.
create function public.record_admin_view(p_case_id uuid default null, p_applicant uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_action text := case when p_case_id is not null then 'case-opened' else 'applicant-opened' end;
begin
  if p_case_id is not null then
    perform private.require_admin(p_case_id);
  elsif not private.is_staff() or p_applicant is null then
    raise exception 'not-found';
  end if;
  if not exists (select 1 from public.audit_logs l
       where l.actor_id = auth.uid() and l.action = v_action and l.created_at > now() - interval '1 hour'
         and l.case_id is not distinct from p_case_id
         and (p_case_id is not null or l.subject_id = p_applicant)) then
    perform private.audit(v_action, 'admin', p_case_id, p_applicant);
  end if;
end $$;

-- 13. The service member's authorization -------------------------------------------------------------------------------

-- The applicant or an administrator asks. Returns the link token once; only
-- its hash is kept. A new request replaces an unanswered one.
create function public.request_case_authorization(p_case_id uuid, p_member_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_access text := private.case_access(p_case_id);
  v_case public.cases;
  v_email text := lower(btrim(coalesce(p_member_email, '')));
  v_token text;
begin
  if v_access is null then
    raise exception 'not-found';
  end if;
  select * into v_case from public.cases where id = p_case_id for update;
  if v_case.status = 'closed' then
    raise exception 'case-closed';
  end if;
  if v_case.authorization_state in ('not-needed', 'confirmed') then
    raise exception 'not-required';
  end if;
  if not private.is_email(v_email) then
    raise exception 'email-invalid';
  end if;
  if exists (select 1 from public.applicant_profiles a where a.id = v_case.applicant_id and a.email = v_email)
     or exists (select 1 from public.applications a where a.id = v_case.application_id and a.applicant_email = v_email) then
    raise exception 'email-is-applicant';
  end if;
  if (select count(*) from public.case_authorizations z
       where z.case_id = p_case_id and z.created_at > now() - interval '7 days') >= 3 then
    raise exception 'too-many-requests';
  end if;
  update public.case_authorizations set expires_at = now()
   where case_id = p_case_id and answer is null and expires_at > now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.case_authorizations (case_id, member_email, token_hash, requested_by, expires_at)
  values (p_case_id, v_email, encode(extensions.digest(v_token, 'sha256'), 'hex'), auth.uid(), now() + interval '14 days');
  update public.cases
     set authorization_state = 'pending', authorization_expires_at = now() + interval '14 days',
         latest_kind = 'authorization', latest_at = now()
   where id = p_case_id;
  perform private.audit('authorization-requested', v_access, p_case_id);
  return v_token;
end $$;

create function public.mark_authorization_emailed(p_case_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.case_access(p_case_id) is null then
    raise exception 'not-found';
  end if;
  update public.case_authorizations set emailed_at = now()
   where id = (select max(z.id) from public.case_authorizations z where z.case_id = p_case_id)
     and answer is null;
end $$;

-- Authority an administrator has seen in writing, such as a power of attorney
-- or, for a survivor, papers showing they act for the estate.
create function public.record_case_authorization(p_case_id uuid, p_basis text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin(p_case_id);
  if (select authorization_state from public.cases where id = p_case_id for update) in ('not-needed', 'confirmed') then
    raise exception 'not-required';
  end if;
  insert into public.case_authorizations (case_id, requested_by, answer, answered_at, basis)
  values (p_case_id, auth.uid(), 'confirmed', now(), btrim(coalesce(p_basis, '')));
  update public.cases
     set authorization_state = 'confirmed', authorization_expires_at = null,
         latest_kind = 'authorization', latest_at = now()
   where id = p_case_id;
  perform private.notify_applicant('authorization', p_case_id, 'confirmed');
  perform private.audit('authorization-recorded', 'admin', p_case_id);
end $$;

-- What the service member sees. Holding the link is the proof: it went only
-- to the address given for them. Nothing the applicant wrote about their
-- situation is shown here, only who asked and what for.
create function public.authorization_details(p_token text)
returns table (state text, reference text, applicant_name text, relationship text, member_name text, assistance_type text)
language sql stable security definer set search_path = '' as $$
  select case when z.withdrawn_at is not null then 'withdrawn'
              when z.answer is not null then z.answer
              when c.status = 'closed' then 'closed'
              when z.expires_at < now() then 'expired'
              else 'open' end,
         c.reference, a.applicant_name, a.relationship, s.full_name, a.assistance_type
    from public.case_authorizations z
    join public.cases c on c.id = z.case_id
    join public.applications a on a.id = c.application_id
    join public.service_member_profiles s on s.id = a.service_member_id
   where z.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
$$;

-- p_answer: 'confirmed', 'declined', or 'withdrawn' to take back a yes.
create function public.answer_case_authorization(p_token text, p_answer text, p_name text default null)
returns table (case_id uuid, reference text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_row public.case_authorizations;
  v_case public.cases;
  v_name text := nullif(btrim(coalesce(p_name, '')), '');
begin
  select * into v_row from public.case_authorizations z
   where z.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') for update;
  if not found then
    raise exception 'not-found';
  end if;
  select * into v_case from public.cases c where c.id = v_row.case_id for update;

  if p_answer = 'withdrawn' then
    if v_row.answer is distinct from 'confirmed' or v_row.withdrawn_at is not null then
      raise exception 'not-confirmed';
    end if;
    update public.case_authorizations z set withdrawn_at = now() where z.id = v_row.id;
    perform private.remove_member_documents(v_row.case_id);
  elsif p_answer in ('confirmed', 'declined') then
    if v_row.answer is not null then
      raise exception 'already-answered';
    end if;
    if v_row.expires_at < now() or v_case.status = 'closed' then
      raise exception 'expired';
    end if;
    if p_answer = 'confirmed' and (v_name is null or char_length(v_name) not between 2 and 100) then
      raise exception 'name-required';
    end if;
    update public.case_authorizations z
       set answer = p_answer, answered_at = now(), signed_name = case when p_answer = 'confirmed' then v_name end
     where z.id = v_row.id;
  else
    raise exception 'unknown-answer';
  end if;

  update public.cases c
     set authorization_state = p_answer, authorization_expires_at = null, latest_kind = 'authorization', latest_at = now()
   where c.id = v_row.case_id;
  perform private.notify_applicant('authorization', v_row.case_id, p_answer);
  perform private.notify_admins('authorization', v_row.case_id, p_answer);
  insert into public.audit_logs (actor_kind, actor_name, action, case_id, reference)
  values ('service-member', v_name, 'authorization-' || p_answer, v_case.id, v_case.reference);
  return query select v_case.id, v_case.reference;
end $$;

-- 14. Reads that need more than one table. They run as the caller, so row
--     level security still decides every row.

create function public.my_unread(p_as text default 'applicant')
returns table (messages bigint, notifications bigint)
language sql stable security invoker set search_path = '' as $$
  select
    (select count(*) from public.case_messages m join public.cases c on c.id = m.case_id
      where m.read_at is null
        and (c.applicant_id = (select auth.uid())) = (p_as is distinct from 'admin')
        and m.sender_kind = case when p_as = 'admin' then 'applicant' else 'admin' end),
    (select count(*) from public.notifications n
      where n.recipient_id = (select auth.uid()) and n.read_at is null
        and n.audience = case when p_as = 'admin' then 'admin' else 'applicant' end)
$$;

-- One row per case with its last message. p_as 'applicant' for the caller's
-- own cases, 'admin' for the ones they work on.
create function public.list_conversations(
  p_as text, p_search text default null, p_unread boolean default false, p_limit integer default 100
) returns table (case_id uuid, reference text, status text, applicant_name text, member_name text,
                 assistance_type text, assigned_name text, last_at timestamptz, last_body text,
                 last_sender text, message_count bigint, unread bigint)
language sql stable security invoker set search_path = '' as $$
  select * from (
    select c.id, c.reference, c.status, a.applicant_name, s.full_name as member_name, a.assistance_type,
           c.assigned_name, coalesce(l.created_at, c.created_at) as last_at, left(l.body, 160), l.sender_kind,
           (select count(*) from public.case_messages m where m.case_id = c.id),
           (select count(*) from public.case_messages m where m.case_id = c.id and m.read_at is null
              and m.sender_kind = case when p_as = 'admin' then 'applicant' else 'admin' end) as unread
      from public.cases c
      join public.applications a on a.id = c.application_id
      join public.service_member_profiles s on s.id = a.service_member_id
      left join lateral (select m.created_at, m.body, m.sender_kind from public.case_messages m
                          where m.case_id = c.id order by m.id desc limit 1) l on true
     where (c.applicant_id = (select auth.uid())) = (p_as is distinct from 'admin')
       and (coalesce(btrim(p_search), '') = ''
            or strpos(lower(a.applicant_name), lower(btrim(p_search))) > 0
            or strpos(lower(s.full_name), lower(btrim(p_search))) > 0
            or strpos(lower(c.reference), lower(btrim(p_search))) > 0)
  ) t
  where not p_unread or t.unread > 0
  order by (t.unread > 0) desc, t.last_at desc
  limit least(greatest(p_limit, 1), 500)
$$;

create function public.list_cases(
  p_search text default null, p_status text default null, p_owner text default null,
  p_limit integer default 50, p_offset integer default 0
) returns table (case_id uuid, reference text, status text, status_changed_at timestamptz, created_at timestamptz,
                 latest_at timestamptz, latest_kind text, applicant_id uuid, account_number text, applicant_name text,
                 member_name text, assistance_type text, assigned_to uuid, assigned_name text, unread bigint, total bigint)
language sql stable security invoker set search_path = '' as $$
  select c.id, c.reference, c.status, c.status_changed_at, c.created_at, c.latest_at, c.latest_kind,
         c.applicant_id, p.account_number, a.applicant_name, s.full_name, a.assistance_type,
         c.assigned_to, c.assigned_name,
         (select count(*) from public.case_messages m
           where m.case_id = c.id and m.read_at is null and m.sender_kind = 'applicant'),
         count(*) over ()
    from public.cases c
    join public.applications a on a.id = c.application_id
    join public.service_member_profiles s on s.id = a.service_member_id
    left join public.applicant_profiles p on p.id = c.applicant_id
   where c.applicant_id <> (select auth.uid())
     and (p_status is null or c.status = p_status
          or (p_status = 'open' and c.status not in ('completed', 'closed')))
     and (p_owner is null
          or (p_owner = 'mine' and c.assigned_to = (select auth.uid()))
          or (p_owner = 'unassigned' and c.assigned_to is null))
     and (coalesce(btrim(p_search), '') = ''
          or strpos(lower(a.applicant_name), lower(btrim(p_search))) > 0
          or strpos(lower(s.full_name), lower(btrim(p_search))) > 0
          or strpos(lower(c.reference), lower(btrim(p_search))) > 0
          or strpos(lower(a.applicant_email), lower(btrim(p_search))) > 0
          or strpos(lower(coalesce(p.account_number, '')), lower(btrim(p_search))) > 0)
   order by c.latest_at desc
   limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0)
$$;

create function public.list_applicants(p_search text default null, p_limit integer default 50, p_offset integer default 0)
returns table (id uuid, account_number text, full_name text, email text, phone text, country text,
               created_at timestamptz, confirmed_at timestamptz, applications bigint, open_cases bigint, total bigint)
language sql stable security invoker set search_path = '' as $$
  select p.id, p.account_number, p.full_name, p.email, p.phone, p.country, p.created_at, p.confirmed_at,
         (select count(*) from public.cases c where c.applicant_id = p.id),
         (select count(*) from public.cases c where c.applicant_id = p.id and c.status not in ('completed', 'closed')),
         count(*) over ()
    from public.applicant_profiles p
   where (select private.is_staff())
     -- The team's own accounts are listed only if they have applied.
     and (not exists (select 1 from public.profiles r where r.id = p.id and r.role in ('staff', 'admin'))
          or exists (select 1 from public.cases c where c.applicant_id = p.id))
     and (coalesce(btrim(p_search), '') = ''
          or strpos(lower(coalesce(p.full_name, '')), lower(btrim(p_search))) > 0
          or strpos(p.email, lower(btrim(p_search))) > 0
          or strpos(lower(p.account_number), lower(btrim(p_search))) > 0
          or exists (select 1 from public.cases c
                      where c.applicant_id = p.id and strpos(lower(c.reference), lower(btrim(p_search))) > 0))
   order by p.created_at desc
   limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0)
$$;

-- The addresses an administrator's action should email. Only for a case they work on.
create function public.case_applicant_email(p_case_id uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin(p_case_id);
  return (select a.email from public.cases c join public.applicant_profiles a on a.id = c.applicant_id
           where c.id = p_case_id);
end $$;
