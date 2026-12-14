# Legal review log

The legal reviewer is Natalie Safai (State Bar of California, bar number
359322), registered in `content/reviewers.yaml`. Nothing is approved until she
says so for a named part, with a date. Approvals are recorded in the copy
decks' review records and in `counsel` in `src/copy/legal.ts`.

## Round 1: preliminary findings, 14 DEC 2026

Received by MISSION 20 as a letter covering the review pack (all three parts).
Decision for each part: **revisions required**. She asked for a second review
once changes are made, with the final decision recorded separately per part.

The letter ends with the line "Draft for review and authorization by the named
attorney." Until she confirms she sent or authorized it, treat these as draft
findings. Nothing below records an approval.

### What changed in response

| Her point                                      | Change                                                                                                                                                                                                                                                                                     | Where                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| 1. No attorney-client relationship             | Stated on the family overview, the request page, the form's acknowledgement and the terms                                                                                                                                                                                                  | `src/copy/family.ts`, `src/copy/portal.ts`, `src/copy/legal.ts` |
| 3. Identify the requester                      | The agreement page shows the email address the requester signed in with, next to the name they typed. The form tells the family this                                                                                                                                                       | migration 0005, `portal/confirm/[token]`                        |
| 3. Say what's shared                           | The form and the agreement page say both people see every message once the member agrees, and that staff notes stay private                                                                                                                                                                | `src/copy/portal.ts`                                            |
| 3. Withdrawal                                  | The service member can withdraw from the request page. Their access ends, the family sees it in the history, steps that need agreement move back to initial review, and staff are emailed                                                                                                  | migration 0005, `WithdrawForm`, `withdrawConsentAction`         |
| 3. No access beyond consent                    | Unchanged and tested: the database refuses gated steps without agreement, for admins too. A member who withdraws loses access and stops getting emails                                                                                                                                     | `supabase/tests/family_access.sql`                              |
| 4. Disclaimer above Send                       | Her suggested wording, word for word, above the button; the checkboxes stay                                                                                                                                                                                                                | `IntakeForm`                                                    |
| 5. Privacy notice                              | New sections: cookies and browser storage, Do Not Track, how family requests are protected, how long each kind of record is kept (including backups and logs), how access and deletion requests are handled                                                                                | `src/copy/legal.ts`                                             |
| 6. Retention                                   | The notice now says deleted requests can stay in Supabase backups for 7 days. Categories are listed in `docs/data-retention.md`. On 14 DEC 2026 MISSION 20 chose to keep a short record (reference, dates, the last agreement answer; no names or text) for 30 days after a request closes | `docs/data-retention.md`                                        |
| 7. Terms                                       | New sections: your account and suspension, availability, our content, consumer rights. Liability and governing law are placeholders for her to draft                                                                                                                                       | `src/copy/legal.ts`                                             |
| 8. Absolute scam statements                    | Rewritten to separate a member paying for their own travel from a fee, leave papers or money sent through a stranger. The scam page title changed to "Leave and release aren't for sale."                                                                                                  | `src/copy/family.ts`, `src/config/routes.ts`                    |
| Extra 2. Planning console stays in the browser | Checked: no analytics, no server calls from the console, and the security policy blocks connections to any other host                                                                                                                                                                      | `src/lib/security/headers.ts`                                   |
| Extra 3. Staff can't bypass consent            | Checked and tested (see point 3). What staff write in messages is guarded by the staff reminder, not the database                                                                                                                                                                          | migration 0002                                                  |
| Extra 4. Accessibility claim                   | The statement now says the site hasn't been audited by assistive-technology users and doesn't claim full WCAG 2.1 AA conformance                                                                                                                                                           | `src/copy/legal.ts`                                             |

### Still open

- From MISSION 20: legal name, registered address, jurisdiction of
  incorporation, funding model, registration or licensing status, how fast
  privacy requests are answered, and how long Vercel, Supabase and Resend logs
  are kept. Each shows as a placeholder until supplied.
- From counsel: liability terms, governing law and disputes, and state privacy
  rights. Each is a placeholder in the terms or privacy notice.
- Extra 1: re-check the TERA and medical retirement text against the official
  sources. Their last check was 13 DEC 2026; this environment can't reach those
  sites.
- Extra 6: whether the planning education crosses into regulated investment
  advice is for the financial reviewer, who isn't registered yet.
- Her State Bar record: check bar number 359322 on the State Bar of
  California's attorney search before recording any approval.

## F3 copy for the second review

Phase F3 lets families add documents to a request. It adds text she hasn't
seen, so it goes into the second review with round 1's changes:

| What                                                                                                                                                                                                                                                | Where                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Privacy: new section "Documents you add" (the redraw, who can open, the 5-minute link, every opening in the history, deletion, backups), plus documents in "What we collect", "Who processes it" and "How long we keep it"                          | `src/copy/legal.ts`                                           |
| Terms: new section "Documents" (what not to add, staff may remove one, adding one submits nothing to the military)                                                                                                                                  | `src/copy/legal.ts`                                           |
| The documents section of a request: the cover-the-numbers tick, how to cover them, refusal messages, history lines                                                                                                                                  | `src/copy/portal.ts` (`documentsCopy`, `staffCopy.documents`) |
| "Don't email papers to MISSION 20. If we need to see one, we'll ask you to add it to your private request page, with ID numbers covered." replaces "Never email them to MISSION 20: we don't need them, and we have no secure way to receive them." | `src/copy/family.ts`                                          |
