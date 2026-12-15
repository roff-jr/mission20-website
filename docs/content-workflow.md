# Content workflow

For editors and reviewers. Technical detail is in `architecture.md` (ADR-005
and ADR-006).

## The rule

Nothing about benefits or money is published until qualified people have
reviewed the exact version that will appear. The site enforces this. It is
not a guideline.

## Reviewer roles

| Role      | Reviews                                                             | Who                                                          |
| --------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| Benefits  | Accuracy of US military retirement and benefits information         | A qualified reviewer for US military benefits and retirement |
| Financial | Calculator assumptions, projections and financial-planning language | A qualified financial professional                           |
| Community | Tone, terminology, cultural accuracy and respect                    | A veteran or military-community reviewer                     |

Reviewers are listed in `content/reviewers.yaml` with their name and their
credentials **exactly as they supplied them**, plus who at MISSION 20 confirmed
those credentials and when. `publicDisplay: true` only with their agreement.
Never invent or paraphrase a credential.

Which roles must approve depends on the content:

| Content                                                                  | Required approvals                           |
| ------------------------------------------------------------------------ | -------------------------------------------- |
| Benefits topics                                                          | benefits, community                          |
| Resources: retirement basics, military benefits, life after service      | benefits, community                          |
| Resources: investment education, financial planning, retirement mistakes | financial, community                         |
| Resources: retirement income, family & legacy                            | benefits, financial, community               |
| Glossary terms                                                           | depends on the term's domain, plus community |
| Disclaimers                                                              | financial                                    |

## Lifecycle

```
draft → in-review → published → (superseded | withdrawn)
```

1. **Draft.** Copy the template in the collection folder (`_template.mdx`) to
   `<id>.mdx`. Fill in sources: official pages, with the date you checked
   them. Write for the reader: what it is, why it matters, what to ask,
   where to confirm it.
2. **In review.** Each required reviewer adds a record under `reviews:` for
   the version they reviewed, with `outcome: approved` or `changes-requested`.
3. **Published.** Set `status: published`, the first `published` date and a
   `nextReview` date (normally 12 months; sooner for rules that change often).
   `npm run check:content` refuses to accept `published` unless every required
   role has approved the current version.

## Changing published content

Any change to the substance of an entry:

1. Increase `version` by one.
2. Add a `history` record with the date, a `kind` and a one-line summary.
   Kinds: `rule-change`, `correction`, `source-update`, `editorial`.
3. The previous approvals no longer count. The required reviewers approve the
   new version before it goes live.

## When a federal rule changes

1. Find every entry tagged with the affected retirement system or topic.
2. If the old rule still applies to some readers (for example, to people who
   joined before a certain date), keep the entry. Narrow its `applicability`,
   and write a new entry for the new rule.
3. If the old rule no longer applies to anyone, set `effectiveTo` on the
   entry. Mark it `superseded` and point `supersededBy` at the replacement.
   The old URL stays up with a notice, so links don't break and nobody
   reads an old rule as current.
4. Update sources (new `accessed` dates) and record a `rule-change` in
   `history`.
5. Re-review as above.

## Review dates

- 30 days before `nextReview`, `check:content` starts warning.
- From `nextReview`, the page shows a "due for review" notice to readers.
- 30 days after that, the entry leaves listings and search and shows a stronger
  notice until it is re-reviewed.
- If `effectiveTo` has passed, the entry is never shown as current.
- A daily scheduled check fails when anything is due, overdue or expired, so
  the team is notified.

## Photos

The family pages use six photos (`src/config/photos.ts`, ADR-026). To add one
or replace one:

1. Get written permission from everyone recognisable in it and from the
   photographer, and keep it on file at MISSION 20.
2. Put the original in `photos-src/` at the project root. That folder is
   ignored by git: originals carry names on uniforms and camera data, and must
   never be committed or uploaded anywhere.
3. Add or edit the photo's entry in `src/config/photos.ts`: the file name,
   crop, blur areas (every name tape, unit patch and bystander's face), widths
   no wider than the crop, alt text that names no one, and the permission
   record with the date it was confirmed.
4. Run `npm run photos`. It writes the blurred files to `public/photos/`.
5. Open every output at full size and look at each blurred area. No letter of
   a name or unit should be readable, and the family's own faces should be
   untouched. Adjust the areas and run it again until that's true.
6. Run `npm run check`. The photo tests check the alt text, the sizes and
   that no camera data is left. The launch gate blocks production for a photo
   with no permission record or a missing file.

To take a photo down, delete its entry and its files in `public/photos/`, and
remove `<FamilyPhoto>` from the page that showed it.

## Copy rules

`npm run check:copy` flags banned phrases and promises. See
`docs/creative-direction.md` §7–8 for voice and financial language. In short:
plain words, conditional language for anything forward-looking, no
individualized advice, "service members" rather than "soldiers".
