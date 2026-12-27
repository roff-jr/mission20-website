-- Asking a service member to agree is for the team only.
--
-- request_case_authorization returns the private link's token to whoever calls
-- it. 0010 let the applicant call it as well. The site never offered that, but
-- an applicant calling the API directly could have taken the link and agreed
-- in the service member's name. Both functions now need an administrator who
-- can open the case.

create or replace function public.request_case_authorization(p_case_id uuid, p_member_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_case public.cases;
  v_email text := lower(btrim(coalesce(p_member_email, '')));
  v_token text;
begin
  perform private.require_admin(p_case_id);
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
  perform private.audit('authorization-requested', 'admin', p_case_id);
  return v_token;
end $$;

create or replace function public.mark_authorization_emailed(p_case_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin(p_case_id);
  update public.case_authorizations set emailed_at = now()
   where id = (select max(z.id) from public.case_authorizations z where z.case_id = p_case_id)
     and answer is null;
end $$;
