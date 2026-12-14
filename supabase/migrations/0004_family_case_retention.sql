-- Closed family requests are kept for at most 3 days (72 hours), as MISSION 20
-- decided on 14 DEC 2026. The same figure is caseLimits.closedRetentionHours in
-- src/config/family-cases.ts and companyConfig.familyCaseRetention in the
-- privacy notice; a unit test checks this file against the config.
--
-- The job runs every hour and deletes requests closed more than 71 hours ago,
-- so nothing closed lives past 72 hours. Deleting a request deletes its
-- messages, history and consent row (on delete cascade).

create or replace function private.purge_closed_family_cases(p_keep interval) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  -- A floor against a typo in a schedule: a family needs at least a day to
  -- read the closing message.
  if p_keep < interval '1 day' then
    raise exception 'retention period under 1 day: %', p_keep;
  end if;
  delete from public.family_cases where closed_at is not null and closed_at < now() - p_keep;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function private.purge_closed_family_cases(interval) from public, anon, authenticated;

create index if not exists family_cases_closed_idx on public.family_cases (closed_at)
  where closed_at is not null;

select cron.schedule(
  'family-case-retention',
  '23 * * * *',
  $$select private.purge_closed_family_cases(interval '71 hours')$$
);
