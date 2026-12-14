-- Changes from the legal reviewer's preliminary findings (14 DEC 2026).
--
-- 1. A service member who agreed can withdraw. Withdrawing ends their access
--    to the request, records it in the history the family sees, and moves any
--    step that needs their agreement back to initial review. Their earlier
--    messages stay on the request: they were shared while they agreed.
-- 2. The agreement page shows the email address the requester signed in with,
--    beside the name and connection they typed, so the service member can see
--    who is asking. The request form tells the family this.

alter table public.family_cases drop constraint family_cases_consent_check;
alter table public.family_cases add constraint family_cases_consent_check
  check (consent in ('not-needed', 'pending', 'confirmed', 'declined', 'expired', 'withdrawn'));

alter table public.family_case_events drop constraint family_case_events_consent_check;
alter table public.family_case_events add constraint family_case_events_consent_check
  check (consent is null or consent in ('pending', 'confirmed', 'declined', 'expired', 'withdrawn'));

create function public.withdraw_family_consent(p_case_id uuid) returns text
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
  -- Only the service member who agreed can withdraw; anyone else learns nothing.
  if not found or v_case.member_id is distinct from v_uid then
    raise exception 'not-found';
  end if;
  if v_case.closed_at is not null then
    raise exception 'case-closed';
  end if;
  if v_case.consent <> 'confirmed' then
    raise exception 'not-confirmed';
  end if;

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

-- Same as 0002, plus the requester's sign-in email while the link is open.
drop function public.family_consent_details(text);
create function public.family_consent_details(p_token text)
returns table (state text, reference text, category text, applicant_name text,
               relationship text, summary text, opened_at timestamptz, applicant_email text)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  r record;
begin
  if auth.uid() is null then
    raise exception 'not-signed-in' using errcode = '42501';
  end if;
  select c.reference, c.category, c.applicant_name, c.relationship, c.summary, c.created_at,
         c.consent, c.consent_expires_at, c.closed_at, q.member_email, q.answer, u.email as applicant_email
    into r
    from public.family_consent_requests q
    join public.family_cases c on c.id = q.case_id
    left join auth.users u on u.id = c.applicant_id
   where q.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');

  if not found then
    return query select 'not-found'::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz, null::text;
  elsif r.answer is not null then
    return query select r.answer::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz, null::text;
  elsif r.closed_at is not null then
    return query select 'closed'::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz, null::text;
  elsif r.member_email is distinct from lower(auth.jwt() ->> 'email') then
    return query select 'wrong-account'::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz, null::text;
  elsif r.consent = 'expired' or r.consent_expires_at < now() then
    return query select 'expired'::text, r.reference::text, null::text, null::text, null::text, null::text, null::timestamptz, null::text;
  else
    return query select 'open'::text, r.reference, r.category, r.applicant_name, r.relationship, r.summary, r.created_at,
                        r.applicant_email::text;
  end if;
end $$;

revoke all on function public.family_consent_details(text) from public, anon;
grant execute on function public.family_consent_details(text) to authenticated;
