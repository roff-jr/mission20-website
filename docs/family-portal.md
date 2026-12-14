# Family portal (phase F2)

The family portal is where a family member sends a request for family
assistance and follows it, and where MISSION 20 staff answer. It lives under
`/portal` (families) and `/staff` (the console). Everything else on the site
stays static; these two areas render per request and are never cached,
indexed or linked from the sitemap.

This file is the runbook: what is already set up, what someone with the
Supabase, Resend and Vercel accounts still has to do, and why the database
looks the way it does. ADR-024 in `architecture.md` has the design decisions.

## What is already done

- Supabase project `lceeemcklrehnwbnqmxd` (us-east-1), on the free plan.
- Migrations `0001` (contact requests), `0002` (family cases) and `0003` (an
  index) are applied. `0002` creates the tables, row level security, the
  functions every write goes through, and a nightly job that expires consent
  requests nobody answered within 14 days.
- `supabase/tests/family_access.sql` passes against the project. It runs in a
  transaction and rolls back, so it can be run again at any time (SQL editor,
  psql or the Supabase MCP `execute_sql` tool). It checks that one family
  can't see another's case, that internal notes stay internal, that a service
  member sees nothing until they've confirmed, and that only staff can change
  a status.
- Vercel: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for Preview and
  Production.

## What still has to be done

Until all of this is done, the portal works for sign-in only if Supabase's
built-in mailer happens to deliver (it only sends to the project team's own
addresses), and no consent email or staff notice is sent.

### 1. Resend (sends every portal email)

Resend is installed on the Vercel team but not connected to this project.

1. In Resend, add and verify the sending domain (DNS records at the domain's
   registrar). Until a domain is verified, Resend only delivers to the
   account owner's address.
2. In Vercel, **Integrations → Resend → Manage**, add the `mission20-website`
   project. That sets `RESEND_API_KEY`. If it doesn't, create an API key with
   sending access in Resend and add it by hand.
3. Add to Vercel (Preview and Production):

| Variable            | Example                                    | What it's for                                     |
| ------------------- | ------------------------------------------ | ------------------------------------------------- |
| `FAMILY_EMAIL_FROM` | `MISSION 20 <family@your-verified-domain>` | Sender for consent requests and update notices    |
| `FAMILY_NOTIFY_TO`  | `o20mission@outlook.com` (set in Vercel)   | Told about new requests and family replies        |
| `RATE_LIMIT_SALT`   | 32+ random characters                      | Hashes IPs and emails in the sign-in rate limiter |

Redeploy after changing variables; Vercel applies them to new deployments
only.

### 2. Supabase Auth settings (dashboard)

**Custom SMTP** (Authentication → Emails → SMTP Settings). The sign-in code
comes from Supabase, not from this app, so Supabase needs Resend too:

- Host `smtp.resend.com`, port `465`, username `resend`, password: a Resend
  API key.
- Sender: the same address as `FAMILY_EMAIL_FROM`.
- Then raise the email rate limit (Authentication → Rate Limits) to what the
  Resend plan allows. The free plan sends 100 a day.

**Email codes** (Authentication → Sign In / Providers → Email):

- Keep Email enabled and **Confirm email** on.
- Set **Email OTP Length** to 6. The sign-in page says "six-digit code"; the
  form itself accepts 6 to 10 digits, so a different setting still works but
  the wording would be wrong.
- Set **Email OTP Expiration** to 600 seconds (10 minutes).

Supabase has no switch that turns off passwords while keeping email codes.
The portal never asks for a password. Someone could still create a password
account by calling the Auth API directly; that account gets exactly what any
family member gets, because row level security and the database functions
decide what anyone can see or do, not the sign-in method.

**URL configuration** (Authentication → URL Configuration):

- Site URL: the production origin, for example `https://www.example.com`.
- Redirect URLs, one per line:
  - `https://www.example.com/portal/auth/confirm`
  - `https://*-roff-jr.vercel.app/portal/auth/confirm` (previews; replace
    `roff-jr` with the Vercel team slug if it differs)
  - `http://localhost:3000/portal/auth/confirm`

**Email templates** (Authentication → Emails → Templates). Edit both
**Magic Link** and **Confirm signup** (a first sign-in uses the second). Each
must show the code, and its link must use `token_hash` so it works on any
device, not just the browser that asked for it:

```html
<h2>Your MISSION 20 sign-in code</h2>
<p>Enter this code on the sign-in page: <strong>{{ .Token }}</strong></p>
<p>
  Or open this link on any device:
  <a href="{{ .SiteURL }}/portal/auth/confirm?token_hash={{ .TokenHash }}&type=email">sign in to the family portal</a>
</p>
<p>The code works once and expires in 10 minutes. If you didn't ask for it, ignore this email.</p>
```

Subject for both: `Your MISSION 20 sign-in code`.

**Captcha**: leave it off. Supabase's captcha protection rejects any sign-in
request that doesn't carry a captcha token, and the sign-in form doesn't send
one. Turning it on without a code change locks everyone out. The portal
already rate-limits sign-in by IP and by email address.

### 3. The first administrator

Staff are ordinary accounts with a role. Sign in once through `/portal/sign-in`
with the address that should run the console, then run this in the SQL editor:

```sql
update public.profiles
   set role = 'admin'
 where id = (select id from auth.users where email = 'person@example.com');
```

Use `'staff'` instead of `'admin'` for everyone else who answers families.
Only an administrator can assign a request to someone other than themselves.
To remove access, set the role back to `'applicant'`.

### 4. Retention

MISSION 20 decided on 14 DEC 2026 that closed requests are kept for at most
3 days. Migration `0004_family_case_retention.sql` schedules that, and it is
applied to the project: the `family-case-retention` job runs at 23 minutes
past every hour and deletes requests closed more than 70 hours ago (71 before
migration 0008). Deleting a request deletes its history, messages and consent
records with it, and queues its stored documents for the file sweep at 53
minutes past the hour, so neither the request nor its files outlive 72 hours.
Open requests are never touched.

The function refuses a period under one day, so a typo in a schedule can't
wipe requests a family hasn't read yet.

The period appears in four places that a unit test keeps in step:
`caseLimits.closedRetentionHours` in `src/config/family-cases.ts`, the
"Case closed" status text, `company.familyCaseRetention` (the privacy
notice) and the migration. Families see the exact deletion time on a closed
request, and the closing email tells them to copy what they want to keep.

To change the period, change all four and add a migration that reschedules
the job (`cron.schedule` with the same name replaces it).

Since migration 0006 the same job first copies a short record of each request
it deletes into `private.family_case_records`: the reference, when it opened
and closed, and the service member's last answer with its date. No names,
email addresses, summary or messages. Records are deleted 30 days after the
request closed (`caseLimits.closedRecordDays`, `company.familyRecordRetention`).
The website can't read them; use the Supabase dashboard when a question about
an old request comes up. See `docs/data-retention.md`.

### 5. Documents (phase F3)

Families, and a service member who agreed, can add up to 5 documents to an
open request. Staff open them and can remove one with a reason; staff can't
upload. Nothing is stored as sent: the server redraws each file
(`src/lib/family/documents/rebuild.ts`) and keeps only that copy.

Migration 0007 creates two private buckets with no storage policies, so no
signed-in person can reach them directly:

- `family-uploads-incoming`: originals, 10 MB, PDF, JPG or PNG. An original
  lives only until its check finishes.
- `family-documents`: rebuilt files, PDF or JPG.

The server moves files with the service role key, and only after a database
function, called as the signed-in person, has said yes. Add two variables in
Vercel (Production and Preview), server-side only, never `NEXT_PUBLIC_`:

- `SUPABASE_SERVICE_ROLE_KEY`: Supabase, Project Settings, API keys, the
  secret key.
- `CRON_SECRET`: at least 32 random characters. Vercel sends it to the sweep
  as `Authorization: Bearer <secret>`.

```bash
openssl rand -hex 32
```

**The sweep.** `vercel.json` declares the schedule `family-document-sweep`:
POST `/api/family-documents/sweep` at 53 minutes past every hour, 30 minutes
after the database purge. It marks uploads that never finished, deletes the
files the database has queued in `private.storage_deletions`, and clears
originals older than 3 hours. A static schedule starts active in production
and inactive in Preview. To try it on a Preview branch:

```bash
vercel schedules enable family-document-sweep --git-branch f3-document-uploads --for 2h
```

To run it now and see its history:

```bash
vercel schedules invoke family-document-sweep
```

```bash
vercel schedules executions list family-document-sweep --since 1d
```

A healthy run answers `{ "swept": n, "deleted": n }`. In the SQL editor,
`select count(*) from private.storage_deletions;` should be close to 0 after
a run; a number that keeps growing means storage is refusing deletions.

### 6. Before launch

- **Upgrade Supabase to Pro.** Free projects pause after a week without
  activity, and a paused project means families can't sign in. Pro also adds
  daily backups.
- The legal reviewer is Natalie Safai (State Bar of California, bar number
  359322), registered on 14 DEC 2026 from details MISSION 20 supplied. Check
  her record on the State Bar's attorney search before her first approval is
  recorded. She needs to read and approve three copy decks: "Military family
  assistance" (`src/copy/family.ts`), "Legal documents" (`src/copy/legal.ts`)
  and this one (`src/copy/portal.ts`). Record each approval with its date
  only after she has said so. She isn't named on the public site.
- Fill the other placeholders the launch gate lists. Who answers families is
  set ("MISSION 20's management team", no background claimed) and so is the
  retention period.
- Ask the benefits, legal and community reviewers to approve the portal copy
  deck (`src/copy/portal.ts`).

## How it works

### Who can see what

| Who                    | Sees                                                                   | Can do                                                                      |
| ---------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| The family member      | Their own requests, every status change, messages that aren't internal | Open a request, write a message                                             |
| The service member     | A request that names them, once they've confirmed it                   | Confirm or decline; then the same as the family member                      |
| Staff                  | Unclaimed requests and the ones assigned to them, with internal notes  | Claim, change status, reply, write internal notes, resend the consent email |
| Administrator          | Every request                                                          | As staff, and assign a request to anyone                                    |
| Anyone else, signed in | Nothing                                                                | Nothing                                                                     |

The server never uses a service role key for the portal. Every query runs as
the signed-in person, with the publishable key and their session cookie, so
the database applies row level security to everything. Staff don't see
requests another staff member has claimed, so a family's details reach the
fewest people who need them. Writes go through
`SECURITY DEFINER` functions that check who is calling before they change
anything. The browser never talks to Supabase directly, which keeps the
content security policy closed (`connect-src 'self'`).

### Service member consent

Early retirement and separation requests name the service member's email
address. Supabase stores a random token; the member gets an email with a link
to `/portal/confirm/<token>`, signs in with that address, and agrees or
declines. Until they agree, staff can't move the request past initial review:
the statuses for documentation preparation, referral and waiting on an
official decision are refused by the database. An unanswered request expires
after 14 days and staff can send a new one.

The email tells staff the member agreed. It doesn't prove who they are or
give anyone legal authority, and the console says so beside every consent
state.

### What the emails say

No email contains anything from a request. Families get "Your MISSION 20
request has an update" with the reference (`M20-` and six characters) and a
link. Staff get "New family assistance request" or "Activity on a family
assistance request", again with only the reference. The consent email gives
the name the family member typed and says the question is about the member's
retirement or separation; what they wrote is behind the link. All of them are
plain text, written in `src/copy/portal.ts`.

### Statuses

The eight statuses are MISSION 20's own, defined in
`src/config/family-cases.ts` and checked against the migration by a unit test.
Every status page says they track our review, not a military decision.

## Security advisor notes

Supabase's security advisor reports two kinds of finding. Both are intended.

- **RLS enabled, no policy** on `contact_requests` and
  `family_consent_requests`. No policy means no access through the API at
  all. The contact form writes with the service role key; consent tokens are
  only read and written inside the database functions.
- **Signed-in users can execute SECURITY DEFINER function** (nine functions).
  These are the portal's write path. Each one starts by checking `auth.uid()`
  and the caller's role or relationship to the case, and the signed-out role
  can't call any of them. `family_case_recipients` returns email addresses,
  so it answers staff only.
