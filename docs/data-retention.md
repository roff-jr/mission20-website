# Data retention

What the site keeps, where, for how long and how it's deleted. Written for the
legal reviewer's point 6 (14 DEC 2026). The privacy notice
(`src/copy/legal.ts`) must say the same thing; the periods it shows come from
`src/config/company.ts`.

| Record                                                                                         | Where                                                                      | Kept                                                                  | How it's deleted                                                                                                                           |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Family request content (summary, messages)                                                     | Supabase: `family_cases`, `family_case_messages`                           | While open; up to 72 hours after it's closed                          | Hourly job `family-case-retention` (migrations 0004, 0008) deletes requests closed more than 70 hours ago; messages go with them (cascade) |
| Administrative history (status, assignment)                                                    | Supabase: `family_case_events`                                             | Same as the request                                                   | Deleted with the request (cascade)                                                                                                         |
| Consent record (link hash, answer, time)                                                       | Supabase: `family_consent_requests`, plus consent events                   | Same as the request; the member's email is cleared on answer or close | Deleted with the request (cascade)                                                                                                         |
| Closed-request record (reference, opened and closed dates, last agreement answer and its date) | Supabase: `private.family_case_records`, not reachable through the website | 30 days after the request closes                                      | Written by the hourly job just before the request is deleted; deleted by the same job 30 days after closing (migration 0006)               |
| Portal accounts (email, role)                                                                  | Supabase Auth `auth.users`, `public.profiles`                              | Until deleted on request                                              | By hand in Supabase, on a written request. Not automatic                                                                                   |
| Contact form messages                                                                          | Supabase: `contact_requests`                                               | `[CONTACT DATA RETENTION PERIOD]`                                     | Not scheduled yet. Needs the period from MISSION 20, then a job like 0004                                                                  |
| Database backups                                                                               | Supabase                                                                   | 7 days on the Pro plan; none on Free                                  | Overwritten by Supabase. A deleted request can survive in a backup for up to 7 days                                                        |
| Request and sign-in logs (IP, time)                                                            | Vercel, Supabase                                                           | `[SECURITY LOG RETENTION PERIOD]`                                     | By each provider, on its own schedule. Check the current plan's limits for each                                                            |
| Email records                                                                                  | Resend; staff alerts also in the o20mission@outlook.com mailbox            | `[EMAIL RECORD RETENTION PERIOD]`                                     | By Resend on its schedule; the mailbox by hand. Emails carry a reference and a link, not request content                                   |
| Planning console answers                                                                       | The visitor's browser tab (session storage)                                | Until the tab closes or they clear it                                 | Never reaches us                                                                                                                           |
| Checklist ticks                                                                                | The visitor's browser (local storage)                                      | Until they clear them                                                 | Never reaches us                                                                                                                           |

## Decision

The reviewer suggested separate periods for request content, administrative
records, security logs, consent records and anything the law requires keeping.
On 14 DEC 2026 MISSION 20 chose to keep a short record of each closed request
for 30 days after it closes. It holds the reference, when the request opened
and closed, and the service member's last answer with its date, and nothing
else: no names, email addresses, summary or messages. The request itself is
still deleted within 72 hours of closing.

Read the records from the Supabase dashboard (SQL editor or table view,
schema `private`). If a family asks for everything about them to be deleted,
delete their record too, unless counsel advises keeping it.
