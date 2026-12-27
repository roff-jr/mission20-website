# Legal review log

The legal reviewer is Natalie Safai (State Bar of California, bar number
359322), registered in `content/reviewers.yaml`. Nothing is approved until the
reviewer says so for a named part, with a date. Approvals are recorded in the
copy decks' review records and in `counsel` in `src/copy/legal.ts`.

Round 1 (14 DEC 2026) covered the original version of the site. Its log is
`docs/legal-review.md` on `main`.

## Round 2: letter of 27 DEC 2026

Received through MISSION 20 as pasted text, covering the consultancy site and
the applicant portal. It describes the safeguards as positive and approves
nothing: "Before final legal approval and public launch, the remaining
corporate disclosures, attorney arrangements, privacy provisions, retention
policies, terms of use and consent wording should be completed and
independently verified."

It ends "Proposed for review by Natalie Safai". It has no signature, and it
doesn't answer the questions in the review pack. Until the reviewer confirms
it directly, treat it as a draft. No approval is recorded from it.

### What changed in response

| Point in the letter               | Change                                                                                                                                                                                                         | Where                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 1, 6. Boundaries clear throughout | The homepage's services and closing sections, the Contact page and the footer say an email isn't a military application and creates no attorney-client relationship. The email every button starts says so too | `src/copy/consultancy.ts`, `src/lib/inquiry.ts` |
| 3. Consent                        | The agreement page and the terms say an agreement isn't a power of attorney. The terms add that it doesn't prove who typed it                                                                                  | `src/copy/portal.ts`, `src/copy/legal.ts`       |
| 5. Security and data handling     | New section on protection. Do Not Track, backups and provider records covered. Who on the team can open a new case corrected                                                                                   | `src/copy/legal.ts`                             |
| 7. Financial guidance             | The disclosures and the application form say MISSION 20 gives no investment advice                                                                                                                             | `src/copy/legal.ts`, `src/copy/portal.ts`       |
| Remaining disclosures and terms   | Sections added for the company, how it is paid, availability, content, consumer rights, liability and governing law. Unknown facts show as blanks                                                              | `src/copy/legal.ts`, `src/config/company.ts`    |

### Still open

- From MISSION 20: legal name, address, phone, founder, where it is
  incorporated, registration and licenses, how it is paid (including any
  arrangement with an attorney), reply time, how long emails are kept, and how
  soon privacy requests are answered.
- From counsel: liability terms, governing law and disputes, state privacy
  rights, and whether keeping cases until someone asks for deletion is
  acceptable.
- The questions in the review pack.
