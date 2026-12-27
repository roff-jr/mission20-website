# Applicant portal

Accounts, applications, the Case Center, messages, documents and the
administrator pages. Applicants use `/portal`, the team uses `/admin`.

## What it needs

Set these in Vercel (Project > Settings > Environment Variables), for
Production and Preview, then redeploy. Never commit them, and never give one a
name that starts with `NEXT_PUBLIC_`.

| Setting                                  | Where it comes from                                                                  | Without it                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `SUPABASE_URL`                           | Supabase > Project Settings > Data API                                               | The portal says it isn't open yet                            |
| `SUPABASE_PUBLISHABLE_KEY`               | Supabase > Project Settings > API Keys                                               | The same                                                     |
| `SUPABASE_SERVICE_ROLE_KEY`              | The secret key on that same page. Mark it Sensitive in Vercel                        | No documents. In production, nobody can register             |
| `RESEND_API_KEY`                         | resend.com > API Keys, with sending access only                                      | No emails. The portal's own notifications still work         |
| `PORTAL_EMAIL_FROM`                      | An address on a domain verified in Resend, such as `MISSION 20 <portal@example.com>` | The same                                                     |
| `PORTAL_NOTIFY_TO` or `FAMILY_NOTIFY_TO` | The team's inbox                                                                     | The team sees new applications and messages only in `/admin` |
| `RATE_LIMIT_SALT`                        | 32 or more random characters                                                         | A fixed salt is used                                         |
| `CRON_SECRET`                            | 32 or more random characters                                                         | The hourly clean-up of leftover files doesn't run            |

`npm run launch:check` lists whatever is missing, and a production build fails
until it's there.

In Supabase, under Authentication: set the Site URL to the site's address, add
`https://the-site/portal/**` to the redirect URLs, require confirmed email
addresses, and set the minimum password length to 10. The two templates in
`supabase/templates` are only used while Resend isn't connected.

## The first administrator

1. Register at `/portal/register` like anyone else and confirm the address.
2. In Supabase, open the SQL Editor and run this with your own address and the
   name applicants should see on replies:

   ```sql
   update public.profiles
      set role = 'admin', display_name = 'Name on replies'
    where id = (select id from auth.users where email = 'you@example.com');
   ```

3. Sign out and in again. The account now opens at `/admin`.

`role` can only be changed there. No page and no signed-in person can change
it, administrators included. To add a colleague, use `'admin'` or `'staff'`;
to remove one, use `'applicant'`.

|                                                                      | Administrator | Staff                               |
| -------------------------------------------------------------------- | ------------- | ----------------------------------- |
| See cases, documents and messages                                    | All           | Unassigned ones and their own       |
| Reply, change status, set next steps, add notes, ask for information | Yes           | On those cases                      |
| Assign a case                                                        | To anyone     | To themselves, or release their own |
| Audit log for all cases                                              | Yes           | No, only each case's own record     |

Nobody works on a case they opened themselves.

## How it keeps people apart

The database decides, whatever a page asks for. Every table has row level
security: applicants read only rows on their own account and cases. Nobody
writes to a table directly. Every change goes through a function that checks
who is asking, does one thing, and writes the case history, the notification
and the audit log in the same step.

Documents go from the browser to a private bucket on a one-time link. The
server then rebuilds each file (PDF pages as images, photos re-encoded), saves
the clean copy in a second private bucket and deletes the original. Files are
opened through `/portal/documents/<id>`, which checks access and writes it
down each time.

When someone applies for another person, the case starts with "Service
member's authorization: not on file". Until the service member agrees through
their own private link, or an administrator records written authority they have
seen, the database refuses to take in that person's records. If they withdraw,
those records are deleted. Only an administrator can create that link. The
applicant can't, because whoever holds the link can answer it.

Applications, messages and case history are kept until someone asks for
deletion. Supabase refuses to delete a person who still has cases, so nobody
does it by accident. To delete someone's account, cases, messages and files at
their request, run this in the SQL Editor. It can't be undone:

```sql
select private.erase_applicant((select id from auth.users where email = 'them@example.com'));
```

Their files go with the next hourly clean-up. The audit log keeps that
something happened, without the name.

## Changing the database

Migrations are in `supabase/migrations`, in order. After one that changes a
public table or function, regenerate `src/lib/supabase/database.types.ts` and
run the security advisors in Supabase.

## Tests

`tests/stack/fetch.sh` downloads the programs Supabase itself runs (sign-in,
database API and storage). Then:

```bash
npm run test:portal
```

This starts them on this machine with an empty database, applies every
migration, builds the site against them and walks through the portal in real
browsers: the twelve checks from the brief, accounts and passwords, documents,
the service member's authorization, staff access, and every page on a desktop
and a phone. It needs Linux and Postgres 16, and touches nothing hosted.

The access rules have their own tests in `supabase/tests`, which run with
`psql` against that same database.
