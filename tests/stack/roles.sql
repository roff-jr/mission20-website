-- What a hosted Supabase project already has before the first migration:
-- the API roles, the extensions schema and an empty auth and storage schema.
-- pg_cron isn't available here, so scheduled jobs are recorded, not run.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create role authenticator login noinherit password 'postgres';
grant anon, authenticated, service_role to authenticator;
create role supabase_auth_admin login noinherit createrole password 'postgres';
create role supabase_storage_admin login noinherit createrole password 'postgres';
grant anon, authenticated, service_role to supabase_storage_admin;

create schema extensions;
grant usage on schema extensions to public;
create extension pgcrypto schema extensions;
create extension "uuid-ossp" schema extensions;

create schema auth authorization supabase_auth_admin;
grant usage on schema auth to anon, authenticated, service_role;
alter role supabase_auth_admin set search_path = auth;
create schema storage authorization supabase_storage_admin;
grant usage on schema storage to anon, authenticated, service_role;
-- As on hosted Supabase: the API roles may use what the storage service creates. Its row level security decides the rest.
alter default privileges for role supabase_storage_admin in schema storage grant all on tables to anon, authenticated, service_role;
alter default privileges for role supabase_storage_admin in schema storage grant all on functions to anon, authenticated, service_role;
alter default privileges for role supabase_storage_admin in schema storage grant all on sequences to anon, authenticated, service_role;
alter role supabase_storage_admin set search_path = storage, extensions;
grant all on schema public to supabase_storage_admin;
grant create on database postgres to supabase_storage_admin, supabase_auth_admin;

grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;

create schema cron;
create table cron.job (jobname text primary key, schedule text, command text);
create function cron.schedule(name text, at text, run text) returns bigint language sql as $$
  insert into cron.job values (name, at, run)
  on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command;
  select 1::bigint;
$$;
create function cron.unschedule(name text) returns boolean language sql as $$
  delete from cron.job where jobname = name; select true;
$$;
