-- Military family assistance cases (phase F2).
--
-- How access works:
-- - Signed-in users READ through row level security: their own cases, or for
--   staff, the unassigned queue and the cases assigned to them.
-- - Every WRITE goes through one of the functions below. Each one checks who
--   is calling. No signed-in user can insert, update or delete a table row
--   directly, so the rules live in one place and can be tested.
-- - The anonymous role can reach nothing here.
-- - The service role is not used by the family portal at all.
--
-- Statuses are MISSION 20's own support statuses. None of them is a military
-- status, and nothing here is ever sent to the military.

-- 1. Nothing new in public is reachable by default. Each object is granted below.
alter default privileges for role postgres in schema public
  revoke select, insert, update, delete, truncate, references, trigger on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke usage, select, update on sequences from anon, authenticated;

-- The contact table was created before this change. Only the server writes it.
revoke all on public.contact_requests from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public;
-- Policies below call two helpers in this schema. The schema is not exposed
-- through the Data API, so nothing in it can be called as an endpoint.
grant usage on schema private to authenticated;

-- 2. Profiles and roles --------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'applicant' check (role in ('applicant', 'staff', 'admin')),
  -- Staff only: the name other staff see in the queue. Families never see it.
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  created_at timestamptz not null default now()
);
comment on table public.profiles is
  'One row per account. Roles are set by an administrator in SQL, never by the user.';

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  )
$$;

-- 3. Cases -----------------------------------------------------------------------

create table public.family_cases (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^M20-[A-Z2-9]{6}$'),
  applicant_id uuid not null references auth.users (id) on delete cascade,
  applicant_name text not null check (char_length(applicant_name) between 1 and 80),
  relationship text not null check (relationship in
    ('self', 'spouse', 'partner', 'parent', 'child', 'sibling', 'other-family', 'other')),
  category text not null check (category in
    ('emergency-leave', 'early-retirement', 'separation-transition', 'documents')),
  branch text not null check (branch in
    ('army', 'navy', 'air-force', 'marine-corps', 'space-force', 'coast-guard',
     'army-national-guard', 'air-national-guard', 'not-sure')),
  summary text not null check (char_length(summary) between 20 and 2000),
  status text not null default 'inquiry-received' check (status in
    ('inquiry-received', 'initial-review', 'additional-information-required',
     'documentation-preparation', 'referred-to-authority', 'awaiting-official-decision',
     'guidance-completed', 'case-closed')),
  -- Retirement and separation cases opened by a relative stay at general
  -- information until the service member confirms from their own email.
  consent text not null check (consent in ('not-needed', 'pending', 'confirmed', 'declined', 'expired')),
  consent_sent_at timestamptz,
  consent_expires_at timestamptz,
  -- The service member's own account: the applicant when relationship is
  -- 'self', otherwise set only when the member confirms.
  member_id uuid references auth.users (id) on delete set null,
  assigned_to uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  -- A backstop for the form's own check: no Social Security, card or account numbers.
  constraint family_cases_no_identifiers check (
    summary !~ '(^|[^0-9])[0-9]{3}[- ]?[0-9]{2}[- ]?[0-9]{4}([^0-9]|$)'
    and summary !~ '([0-9][ -]?){12,}'
  ),
  constraint family_cases_closed check ((status = 'case-closed') = (closed_at is not null))
);

create index family_cases_applicant_idx on public.family_cases (applicant_id);
create index family_cases_member_idx on public.family_cases (member_id) where member_id is not null;
create index family_cases_assigned_idx on public.family_cases (assigned_to);
create index family_cases_open_idx on public.family_cases (updated_at desc) where closed_at is null;

-- The status history a family sees, plus staff-only assignment entries.
create table public.family_case_events (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.family_cases (id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('opened', 'status', 'consent', 'assigned')),
  status text check (status is null or status in
    ('inquiry-received', 'initial-review', 'additional-information-required',
     'documentation-preparation', 'referred-to-authority', 'awaiting-official-decision',
     'guidance-completed', 'case-closed')),
  consent text check (consent is null or consent in ('pending', 'confirmed', 'declined', 'expired')),
  note text check (note is null or char_length(note) between 1 and 1000),
  visible_to_family boolean not null default true,
  actor_id uuid references auth.users (id) on delete set null
);
create index family_case_events_case_idx on public.family_case_events (case_id, created_at);

create table public.family_case_messages (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.family_cases (id) on delete cascade,
  created_at timestamptz not null default now(),
  author_id uuid references auth.users (id) on delete set null,
  author_kind text not null check (author_kind in ('applicant', 'member', 'staff')),
  -- Staff notes that the family never sees.
  internal boolean not null default false,
  body text not null check (char_length(body) between 1 and 2000),
  constraint family_case_messages_internal check (not internal or author_kind = 'staff'),
  constraint family_case_messages_no_identifiers check (
    body !~ '(^|[^0-9])[0-9]{3}[- ]?[0-9]{2}[- ]?[0-9]{4}([^0-9]|$)'
    and body !~ '([0-9][ -]?){12,}'
  )
);
create index family_case_messages_case_idx on public.family_case_messages (case_id, created_at);
create index family_case_messages_author_idx on public.family_case_messages (author_id, created_at);

-- Only the hash of a consent link is stored. The member's email is kept until
-- they answer or the case closes, then cleared. No role can read this table.
create table public.family_consent_requests (
  case_id uuid primary key references public.family_cases (id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  member_email text check (member_email is null or char_length(member_email) <= 200),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  answer text check (answer is null or answer in ('confirmed', 'declined'))
);

-- 4. Who can see a case -----------------------------------------------------------

-- 'family' for the applicant or the confirmed service member; 'staff' for an
-- administrator, or for staff when the case is unassigned or theirs; otherwise
-- null. Family comes first, so a staff member never sees staff notes on a case
-- they opened themselves, and can't work on it.
create function private.family_access(p_case_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when c.applicant_id = u.uid or c.member_id = u.uid then 'family'
    when p.role = 'admin' then 'staff'
    when p.role = 'staff' and (c.assigned_to is null or c.assigned_to = u.uid) then 'staff'
  end
  from public.family_cases c
  cross join (select auth.uid() as uid) u
  left join public.profiles p on p.id = u.uid
  where c.id = p_case_id
$$;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.family_access(uuid) to authenticated;

-- 5. Row level security: reads only ---------------------------------------------

alter table public.profiles enable row level security;
alter table public.family_cases enable row level security;
alter table public.family_case_events enable row level security;
alter table public.family_case_messages enable row level security;
alter table public.family_consent_requests enable row level security;

grant select on public.profiles to authenticated;
grant select on public.family_cases to authenticated;
grant select on public.family_case_events to authenticated;
grant select on public.family_case_messages to authenticated;
revoke all on public.family_consent_requests from anon, authenticated;

create policy "Own profile, and staff see staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (role in ('staff', 'admin') and (select private.is_staff())));

create policy "Family and assigned staff read cases" on public.family_cases
  for select to authenticated
  using (private.family_access(id) is not null);

create policy "Read the history of a visible case" on public.family_case_events
  for select to authenticated
  using (case private.family_access(case_id)
           when 'staff' then true
           when 'family' then visible_to_family
           else false end);

create policy "Read the messages of a visible case" on public.family_case_messages
  for select to authenticated
  using (case private.family_access(case_id)
           when 'staff' then true
           when 'family' then not internal
           else false end);

-- 6. Writes ------------------------------------------------------------------------

-- Opens a case for the signed-in user. Returns the consent link token once,
-- for retirement and separation cases opened by a relative; only its hash is kept.
create function public.open_family_case(
  p_applicant_name text,
  p_relationship text,
  p_category text,
  p_branch text,
  p_summary text,
  p_member_email text default null
) returns table (case_id uuid, reference text, consent_token text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_own_email text := lower(auth.jwt() ->> 'email');
  v_member_email text := nullif(lower(btrim(coalesce(p_member_email, ''))), '');
  v_needs_consent boolean;
  v_ref text;
  v_id uuid;
  v_token text;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  if (select count(*) from public.family_cases c
       where c.applicant_id = v_uid and c.created_at > now() - interval '1 day') >= 3
     or (select count(*) from public.family_cases c
          where c.applicant_id = v_uid and c.closed_at is null) >= 5 then
    raise exception 'too-many-cases';
  end if;

  v_needs_consent := p_relationship is distinct from 'self'
    and p_category in ('early-retirement', 'separation-transition');
  if v_needs_consent then
    if v_member_email is null or char_length(v_member_email) > 200
       or v_member_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
      raise exception 'member-email-invalid';
    end if;
    if v_member_email = v_own_email then
      raise exception 'member-email-is-yours';
    end if;
  else
    v_member_email := null;
  end if;

  loop
    select 'M20-' || string_agg(substr('ABCDEFGHJKMNPQRSTVWXYZ23456789', get_byte(r.b, i) % 30 + 1, 1), '' order by i)
      into v_ref
      from (select extensions.gen_random_bytes(6) as b) r, generate_series(0, 5) as i;
    exit when not exists (select 1 from public.family_cases c where c.reference = v_ref);
  end loop;

  insert into public.family_cases
    (reference, applicant_id, applicant_name, relationship, category, branch, summary,
     consent, consent_expires_at, member_id)
  values
    (v_ref, v_uid, btrim(p_applicant_name), p_relationship, p_category, p_branch, btrim(p_summary),
     case when v_needs_consent then 'pending' else 'not-needed' end,
     case when v_needs_consent then now() + interval '14 days' end,
     case when p_relationship = 'self' then v_uid end)
  returning id into v_id;

  insert into public.family_case_events (case_id, kind, status, actor_id)
  values (v_id, 'opened', 'inquiry-received', v_uid);

  if v_needs_consent then
    v_token := encode(extensions.gen_random_bytes(32), 'hex');
    insert into public.family_consent_requests (case_id, token_hash, member_email)
    values (v_id, encode(extensions.digest(v_token, 'sha256'), 'hex'), v_member_email);
    insert into public.family_case_events (case_id, kind, consent, actor_id)
    values (v_id, 'consent', 'pending', v_uid);
  end if;

  return query select v_id, v_ref, v_token;
end $$;

-- Records that the consent email went out, so staff can see when it didn't.
create function public.mark_family_consent_emailed(p_case_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.family_access(p_case_id) is null then
    raise exception 'not-found';
  end if;
  update public.family_cases set consent_sent_at = now()
   where id = p_case_id and consent = 'pending';
end $$;

-- What the service member sees before answering. They must be signed in with
-- the address the request was sent to.
create function public.family_consent_details(p_token text)
returns table (state text, reference text, category text, applicant_name text,
               relationship text, summary text, opened_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  r record;
begin
  if auth.uid() is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  select c.reference, c.category, c.applicant_name, c.relationship, c.summary, c.created_at,
         c.consent, c.consent_expires_at, c.closed_at, q.member_email, q.answer
    into r
    from public.family_consent_requests q
    join public.family_cases c on c.id = q.case_id
   where q.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');

  if not found then
    return query select 'not-found'::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz;
  elsif r.answer is not null then
    return query select r.answer::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz;
  elsif r.closed_at is not null then
    return query select 'closed'::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz;
  elsif r.member_email is distinct from lower(auth.jwt() ->> 'email') then
    return query select 'wrong-account'::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz;
  elsif r.consent = 'expired' or r.consent_expires_at < now() then
    return query select 'expired'::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz;
  else
    return query select 'open'::text, r.reference, r.category, r.applicant_name, r.relationship, r.summary, r.created_at;
  end if;
end $$;

-- The service member confirms or declines. Confirming links their account to
-- the case; either answer clears their stored email address.
create function public.answer_family_consent(p_token text, p_answer text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
  v_q public.family_consent_requests;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  if p_answer not in ('confirmed', 'declined') then
    raise exception 'invalid-answer';
  end if;
  select * into v_q from public.family_consent_requests
   where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
   for update;
  if not found then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = v_q.case_id for update;
  if v_q.answer is not null then
    raise exception 'already-answered';
  end if;
  if v_case.closed_at is not null then
    raise exception 'case-closed';
  end if;
  if v_q.member_email is distinct from lower(auth.jwt() ->> 'email') then
    raise exception 'wrong-account';
  end if;
  if v_case.consent = 'expired' or v_case.consent_expires_at < now() then
    raise exception 'expired';
  end if;

  update public.family_consent_requests
     set answered_at = now(), answer = p_answer, member_email = null
   where case_id = v_q.case_id;
  update public.family_cases
     set consent = p_answer,
         member_id = case when p_answer = 'confirmed' then v_uid else member_id end,
         updated_at = now()
   where id = v_q.case_id;
  insert into public.family_case_events (case_id, kind, consent, actor_id)
  values (v_q.case_id, 'consent', p_answer, v_uid);
  return v_case.reference;
end $$;

-- A message on a case. Families write to MISSION 20; staff reply, or leave an
-- internal note. Staff claim a case before writing on it.
create function public.post_family_message(p_case_id uuid, p_body text, p_internal boolean default false)
returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_access text := private.family_access(p_case_id);
  v_case public.family_cases;
  v_kind text;
  v_id bigint;
begin
  if v_uid is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  if v_access is null then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = p_case_id;
  if v_access = 'family' then
    if coalesce(p_internal, false) then
      raise exception 'not-allowed';
    end if;
    if v_case.closed_at is not null then
      raise exception 'case-closed';
    end if;
    v_kind := case when v_case.applicant_id = v_uid then 'applicant' else 'member' end;
  else
    if v_case.assigned_to is distinct from v_uid
       and not exists (select 1 from public.profiles where id = v_uid and role = 'admin') then
      raise exception 'claim-first';
    end if;
    v_kind := 'staff';
  end if;
  if (select count(*) from public.family_case_messages m
       where m.author_id = v_uid and m.created_at > now() - interval '1 day') >= 30 then
    raise exception 'too-many-messages';
  end if;

  insert into public.family_case_messages (case_id, author_id, author_kind, internal, body)
  values (p_case_id, v_uid, v_kind, coalesce(p_internal, false), btrim(p_body))
  returning id into v_id;
  if not coalesce(p_internal, false) then
    update public.family_cases set updated_at = now() where id = p_case_id;
  end if;
  return v_id;
end $$;

-- Staff move a case between MISSION 20's support statuses. Retirement and
-- separation cases opened by a relative can't move into document work,
-- referral or awaiting a decision until the service member has confirmed.
create function public.staff_set_family_case_status(p_case_id uuid, p_status text, p_note text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
begin
  if private.family_access(p_case_id) is distinct from 'staff' then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = p_case_id for update;
  if v_case.assigned_to is distinct from v_uid
     and not exists (select 1 from public.profiles where id = v_uid and role = 'admin') then
    raise exception 'claim-first';
  end if;
  if p_status = v_case.status then
    raise exception 'no-change';
  end if;
  if p_status in ('documentation-preparation', 'referred-to-authority', 'awaiting-official-decision')
     and v_case.consent not in ('not-needed', 'confirmed') then
    raise exception 'consent-required';
  end if;

  update public.family_cases
     set status = p_status,
         closed_at = case when p_status = 'case-closed' then now() end,
         updated_at = now()
   where id = p_case_id;
  if p_status = 'case-closed' then
    update public.family_consent_requests set member_email = null
     where case_id = p_case_id and answered_at is null;
  end if;
  insert into public.family_case_events (case_id, kind, status, note, actor_id)
  values (p_case_id, 'status', p_status, nullif(btrim(coalesce(p_note, '')), ''), v_uid);
end $$;

-- Staff claim an unassigned case or release their own. Administrators can
-- assign any case to any staff member.
create function public.staff_assign_family_case(p_case_id uuid, p_assignee uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
  v_admin boolean := exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
begin
  if private.family_access(p_case_id) is distinct from 'staff' then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = p_case_id for update;
  if p_assignee is not distinct from v_case.assigned_to then
    raise exception 'no-change';
  end if;
  if not v_admin and not (
       (p_assignee = v_uid and v_case.assigned_to is null)
    or (p_assignee is null and v_case.assigned_to = v_uid)) then
    raise exception 'not-allowed';
  end if;
  if p_assignee is not null and (
       not exists (select 1 from public.profiles where id = p_assignee and role in ('staff', 'admin'))
    or p_assignee = v_case.applicant_id
    or p_assignee is not distinct from v_case.member_id) then
    raise exception 'not-staff';
  end if;
  update public.family_cases set assigned_to = p_assignee where id = p_case_id;
  insert into public.family_case_events (case_id, kind, visible_to_family, actor_id)
  values (p_case_id, 'assigned', false, v_uid);
end $$;

-- Issues a new consent link when the first email failed or the link expired.
create function public.staff_reissue_family_consent(p_case_id uuid)
returns table (consent_token text, member_email text, reference text, applicant_name text, category text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_case public.family_cases;
  v_email text;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if private.family_access(p_case_id) is distinct from 'staff' then
    raise exception 'not-found';
  end if;
  select * into v_case from public.family_cases where id = p_case_id for update;
  if v_case.assigned_to is distinct from v_uid
     and not exists (select 1 from public.profiles where id = v_uid and role = 'admin') then
    raise exception 'claim-first';
  end if;
  select q.member_email into v_email from public.family_consent_requests q
   where q.case_id = p_case_id and q.answered_at is null;
  if v_case.closed_at is not null or v_case.consent not in ('pending', 'expired') or v_email is null then
    raise exception 'not-allowed';
  end if;
  update public.family_consent_requests
     set token_hash = encode(extensions.digest(v_token, 'sha256'), 'hex'), created_at = now()
   where case_id = p_case_id;
  update public.family_cases
     set consent = 'pending', consent_sent_at = null, consent_expires_at = now() + interval '14 days'
   where id = p_case_id;
  insert into public.family_case_events (case_id, kind, consent, actor_id)
  values (p_case_id, 'consent', 'pending', v_uid);
  return query select v_token, v_email, v_case.reference, v_case.applicant_name, v_case.category;
end $$;

-- Who to tell that a case has an update. Staff only, and only for cases they can see.
create function public.family_case_recipients(p_case_id uuid)
returns table (kind text, email text)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if private.family_access(p_case_id) is distinct from 'staff' then
    raise exception 'not-found';
  end if;
  return query
    select 'applicant'::text, u.email::text from public.family_cases c join auth.users u on u.id = c.applicant_id
     where c.id = p_case_id
    union all
    select 'member'::text, u.email::text from public.family_cases c join auth.users u on u.id = c.member_id
     where c.id = p_case_id and c.member_id <> c.applicant_id;
end $$;

revoke all on function public.open_family_case(text, text, text, text, text, text) from public, anon;
revoke all on function public.mark_family_consent_emailed(uuid) from public, anon;
revoke all on function public.family_consent_details(text) from public, anon;
revoke all on function public.answer_family_consent(text, text) from public, anon;
revoke all on function public.post_family_message(uuid, text, boolean) from public, anon;
revoke all on function public.staff_set_family_case_status(uuid, text, text) from public, anon;
revoke all on function public.staff_assign_family_case(uuid, uuid) from public, anon;
revoke all on function public.staff_reissue_family_consent(uuid) from public, anon;
revoke all on function public.family_case_recipients(uuid) from public, anon;

grant execute on function public.open_family_case(text, text, text, text, text, text) to authenticated;
grant execute on function public.mark_family_consent_emailed(uuid) to authenticated;
grant execute on function public.family_consent_details(text) to authenticated;
grant execute on function public.answer_family_consent(text, text) to authenticated;
grant execute on function public.post_family_message(uuid, text, boolean) to authenticated;
grant execute on function public.staff_set_family_case_status(uuid, text, text) to authenticated;
grant execute on function public.staff_assign_family_case(uuid, uuid) to authenticated;
grant execute on function public.staff_reissue_family_consent(uuid) to authenticated;
grant execute on function public.family_case_recipients(uuid) to authenticated;

-- 7. Scheduled work ----------------------------------------------------------------

-- Consent links last 14 days. Marks the ones that ran out.
create function private.expire_family_consents() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  with expired as (
    update public.family_cases c
       set consent = 'expired', updated_at = now()
     where c.consent = 'pending' and c.consent_expires_at < now()
    returning c.id
  )
  insert into public.family_case_events (case_id, kind, consent)
  select id, 'consent', 'expired' from expired;
  get diagnostics n = row_count;
  return n;
end $$;

-- Retention: deletes closed cases, with their history and messages, once they
-- have been closed longer than the period in the privacy notice
-- ([FAMILY CASE RETENTION PERIOD], src/config/company.ts). Not scheduled until
-- that period is confirmed; see docs/family-portal.md.
create function private.purge_closed_family_cases(p_keep interval) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  if p_keep < interval '30 days' then
    raise exception 'retention period under 30 days: %', p_keep;
  end if;
  delete from public.family_cases where closed_at is not null and closed_at < now() - p_keep;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function private.expire_family_consents() from public, anon, authenticated;
revoke all on function private.purge_closed_family_cases(interval) from public, anon, authenticated;
revoke all on function private.handle_new_user() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('family-consent-expiry', '17 4 * * *', $$select private.expire_family_consents()$$);
