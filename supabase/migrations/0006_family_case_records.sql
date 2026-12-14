-- A short record of each closed family request, kept for 30 days after it
-- closes. MISSION 20 decided this on 14 DEC 2026, after the legal reviewer
-- suggested keeping some records longer than the request itself, for disputes
-- and security incidents.
--
-- The request, its messages and its history are still deleted within 72 hours
-- of closing (migration 0004). Just before that, the hourly job copies four
-- facts into this table: the reference, when it opened and closed, and the
-- service member's last answer with its date. No names, email addresses,
-- summary or messages.
--
-- The table lives in the private schema, which the website's API can't reach.
-- Read it from the Supabase dashboard when a question about a request needs it.
-- The period is caseLimits.closedRecordDays in src/config/family-cases.ts and
-- company.familyRecordRetention in the privacy notice; a unit test checks this
-- file against both.

create table private.family_case_records (
  reference text primary key,
  opened_at timestamptz not null,
  closed_at timestamptz not null,
  consent text not null,
  consent_changed_at timestamptz,
  request_deleted_at timestamptz not null default now()
);
create index family_case_records_closed_idx on private.family_case_records (closed_at);
revoke all on private.family_case_records from public, anon, authenticated;

-- As in 0004, plus the record written first.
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
  delete from public.family_cases where closed_at is not null and closed_at < now() - p_keep;
  get diagnostics n = row_count;
  return n;
end $$;

create function private.purge_family_case_records(p_keep interval) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  -- A record must outlive the request it describes.
  if p_keep < interval '3 days' then
    raise exception 'record period under 3 days: %', p_keep;
  end if;
  delete from private.family_case_records where closed_at < now() - p_keep;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function private.purge_closed_family_cases(interval) from public, anon, authenticated;
revoke all on function private.purge_family_case_records(interval) from public, anon, authenticated;

-- Same job name, so this replaces the 0004 schedule.
select cron.schedule(
  'family-case-retention',
  '23 * * * *',
  $$select private.purge_closed_family_cases(interval '71 hours'); select private.purge_family_case_records(interval '30 days')$$
);
