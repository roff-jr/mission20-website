-- Contact requests: the only personal data MISSION 20 stores.
-- Written only by the server (service role) through the REST API; the
-- browser never reaches this table. Row level security is on with no
-- policies, so the anonymous and authenticated roles can do nothing.

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (phone is null or char_length(phone) <= 30),
  background text not null check (background in ('active', 'guard-reserve', 'retired-veteran', 'family', 'other')),
  timeline text check (timeline is null or timeline in ('over-2-years', '1-2-years', 'under-1-year', 'left', 'not-applicable')),
  message text not null check (char_length(message) between 10 and 2000),
  handled_at timestamptz
);

alter table public.contact_requests enable row level security;

-- Retention: delete requests older than the period in the privacy notice
-- ([CONTACT DATA RETENTION PERIOD], src/config/company.ts). Schedule with
-- pg_cron once the period is confirmed, for example:
--   select cron.schedule('contact-retention', '0 3 * * *',
--     $$delete from public.contact_requests where created_at < now() - interval '180 days'$$);
