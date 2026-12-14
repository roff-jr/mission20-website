# F3: Document uploads for family requests

Status: design, for MISSION 20's approval. 14 DEC 2026.

## Intent

Families can add a document to their private request page so MISSION 20's
management team can see the paper a question is about: what an office sent
them, or the paper they're unsure of. With the paper in front of them, staff
can give guidance that fits instead of guessing from a description.

That reading of the purpose is ours; MISSION 20 approved the design without
stating one. The original brief asked for "an optional supporting-document
section with appropriate security controls", and F2's plan listed a private
store, type and size limits, metadata removal, a malware check, short-lived
links and deletion.

## Goals

- On an open request, the person who made it, and the service member once
  they've agreed, can add up to 5 documents: PDF, JPG or PNG, up to 10 MB
  each, a PDF up to 20 pages.
- Before each upload they tick a box saying they've covered or removed Social
  Security and DoD ID numbers, account numbers and medical details. Three
  short steps next to it explain how.
- No one, staff included, ever opens the file as uploaded. The server rebuilds
  every file first (see "The safety check"). Originals are deleted within
  minutes, and within 3 hours if something goes wrong.
- Staff open a document through a link that works for 5 minutes. Every
  opening, by anyone, goes into the request's history, which the family sees.
- The person who added a document can delete it at any time. Staff can remove
  one, with a reason the family sees (for example, it showed an ID number),
  and the family is emailed.
- Every file is gone within 72 hours of the request closing, the same promise
  the privacy notice already makes for the request itself.
- Papers about a service member's own retirement or separation follow the
  same rule as the rest of the request: on a request someone else made, no
  uploads until the member has agreed.

## Non-goals

- Staff uploading files to families.
- Detecting ID numbers inside images or scans automatically (OCR). The tick,
  the guidance and staff removal are the controls.
- Previews or thumbnails in lists.
- Templates, filling in or signing documents, or sending anything to an
  official office.
- Keeping original files, or any document in the 30-day closed-request record.

## Anti-goals

These would make F3 a failure even if it works:

- The site becomes a store of Social Security numbers or medical records.
- Anything suggests MISSION 20 files papers with the military, or that adding
  a document starts or speeds up a military process.
- Anyone outside a request sees one of its files, or a file outlives its
  request.
- A family's papers are sent to a company that isn't already named in the
  privacy notice.

## Constraints

- The brief's never-collect list: Social Security numbers, passwords, military
  account credentials, classified or deployment-sensitive details,
  unnecessary personal data. Medical records stay excluded, as the request
  form and terms already say.
- Today nine pages tell families "Never email them to MISSION 20: we don't
  need them, and we have no secure way to receive them." That copy changes
  (see "Copy").
- The privacy notice, terms and family copy are with the legal reviewer.
  F3's copy goes into her second review; the pack is updated after the build,
  before it's sent.
- The portal uses no service role key today. F3 needs one on the server for
  storage (signed URLs, moving and deleting files). It never reaches the
  browser, and every decision about who may do what is made by a database
  function called as the signed-in person first.
- Vercel limits a function's request body to 4.5 MB, so files go straight to
  Supabase Storage on a signed upload link, not through the website.
- Supabase signed upload links last 2 hours and can't be shortened.
- Storage files aren't deleted with database rows, and mustn't be deleted with
  SQL; only the Storage API removes them. Storage isn't in database backups,
  so a deleted file is gone for good.
- The site's security policy allows connections only to itself. The upload
  page has to allow the Supabase storage host as well. Allow it on that page
  only; the planning console keeps "itself only".

## Approaches

1. **Rebuild every file on our server (chosen, MISSION 20 to confirm).**
   Photos are decoded and saved again as new JPEGs. PDFs are drawn page by
   page as pictures and made into a new PDF. Anything hidden in the original
   goes: scripts, attachments, forms, links, location data, other metadata.
   No outside company sees the papers, and no new account is needed. The cost:
   a PDF becomes pictures of its pages, so its text can't be selected and the
   file grows; three new libraries; a few seconds per page.
2. **An outside virus-scanning service.** Keeps PDFs as they are. But every
   family's papers go to another company, which then has to be named in the
   privacy notice, with an account and key to manage. Scanners match known
   threats and miss new ones, and hidden metadata stays unless it's removed
   separately.
3. **Photos only, no PDFs.** The simplest: re-saving images is all the safety
   check needs. But a family with a scanned or emailed PDF would have to
   photograph each page.

MISSION 20 approved a design that said each file is "virus-checked". The
rebuild is how we propose to meet that: it removes active content outright
instead of looking for known threats, and it keeps papers in-house. If MISSION
20 prefers a scanning service, the rest of the design stands; only the safety
check changes.

## How it works

### Data

`public.family_documents`, one row per document:

- `id` uuid, `case_id` (cascade delete with the request).
- `uploaded_by` (user id), `uploader_kind` (`applicant` or `member`).
- `label`: what it is, in the family's words, 1 to 80 characters, with the
  same identifier check as the request summary. The original file name is
  never stored: it can hold names or numbers.
- `status`: `waiting` (link issued), `checking` (being rebuilt), `ready`,
  `rejected` (with a `reject_reason` code).
- `pages`, `bytes`, `mime` of the rebuilt file; `created_at`, `ready_at`.

Families and staff read rows through RLS on the same rule as messages
(`private.family_access`). All writes go through functions. A removed
document's row is deleted; its history entry stays until the request goes.

`family_case_events` gains a `document` kind for added, opened and removed,
with the label in the note. The family sees all of them, including who
opened a file ("MISSION 20", "Family member", "Service member").

`private.storage_deletions`: storage paths waiting to be deleted. Every path
that must go is queued in the same transaction that decides it must go, so a
failed API call is retried rather than forgotten.

### Storage

Two private buckets, no storage policies for signed-in users:

- `family-uploads-incoming`: originals, PDF/JPEG/PNG only, 10 MB limit.
  Path `<case id>/<document id>`.
- `family-documents`: rebuilt files, PDF/JPEG only. Path
  `<case id>/<document id>.pdf|.jpg`.

Only server code with the service role key touches either bucket, and only
after a database function, called as the signed-in person, has said yes.

### Adding a document

1. The family fills in the label, chooses a file and ticks the box. The
   browser checks type and size first, to save a wasted upload.
2. A server action calls `begin_family_document(case, label, mime, bytes)` as
   the person. It checks: they're the applicant or the agreed member; the
   request is open; the consent rule; fewer than 5 documents that aren't
   rejected; at most 10 uploads by this person a day; type and size. It
   creates the row (`waiting`) and returns its id.
3. The server creates a signed upload link for the incoming path and returns
   it. The browser uploads directly to Supabase Storage.
4. The browser calls a finish action. A function marks the row `checking`
   (only from `waiting`, only for its uploader). The server downloads the
   original, runs the safety check, uploads the rebuilt file, queues the
   original for deletion and deletes it at once, then marks the row `ready`
   through a function only the service role can call. Staff get the existing
   "activity" email. If the check fails, the row is `rejected` with a reason
   the family can act on, and the original is deleted.

### The safety check

- The first bytes must match the declared type (`%PDF-`, JPEG, PNG).
- Images: decode with a pixel limit, turn the right way up, scale so the
  longer side is at most 3,000 px, save as a new JPEG. Nothing from the
  original's metadata is kept.
- PDFs: refuse password-protected files and anything over 20 pages; draw each
  page at about 150 dpi; build a new PDF from the page images.
- Time and memory limits on every step. Anything that can't be read is
  rejected as "We couldn't read this file".

Reasons shown to families: not a PDF, JPG or PNG; over 10 MB; over 20 pages;
password-protected; couldn't be read.

### Opening a document

`/portal/documents/[id]`, for families and staff alike: the person must be
signed in; `open_family_document(id)`, called as them, checks access and that
the file is `ready`, and writes the history entry. The server then redirects
to a signed link that lasts 5 minutes. The response is `no-store`, `noindex`
and `no-referrer`, like the other account pages.

### Removing a document

- The uploader: `delete_family_document(id)` queues the file and deletes the
  row; the server deletes the file at once.
- Staff (the one assigned, or an administrator):
  `staff_remove_family_document(id, reason)` does the same, adds the reason to
  the family-visible history, and the family gets the usual update email.
- A closed request is read-only, but the uploader can still delete their own
  documents until the request itself is deleted. (Our call: deleting a paper
  should never wait on anyone.)
- When a service member withdraws their agreement, the documents they uploaded
  are deleted with it, because they lose access and couldn't delete them
  afterwards. Documents the family uploaded stay, like their messages. (Our
  call.)
- Rejected rows show their reason to the family for 24 hours, then the sweep
  deletes them. They don't count toward the 5.

### Deletion on schedule

- `purge_closed_family_cases` queues the storage paths of a request's
  documents before deleting the request.
- Make the purge window 70 hours, not 71, and run the file sweep 30 minutes
  after the purge, so files are gone within 72 hours of closing. The
  "Deleted by" time families see stays true.
- The sweep runs hourly. It deletes everything queued (up to 1,000 a call),
  rejects and queues documents stuck in `waiting` or `checking` for more than
  an hour, and deletes any incoming object older than 3 hours that has no
  `waiting` row. It reads and clears the queue through functions only the
  service role can call.
- Where the sweep runs: a private function on Vercel Schedules is preferred,
  since the site is on Vercel. Schedules is in beta: if it can't run on the
  project's plan, use a path schedule protected by a secret header.

### Pages

On the family's request page, a "Documents" section between Messages and
History:

```
Documents                                         2 of 5
Add a paper when we ask for one, or when it's what your question is about.

Power of attorney     You · 14 Dec 2026     Ready     Open · Delete
Letter from DFAS      You · 14 Dec 2026     Checking…

Add a document
  What is it?          [ Letter from the personnel office ]
  File                 [ Choose file ]  PDF, JPG or PNG, up to 10 MB
  [ ] I've covered or removed Social Security and ID numbers, account
      numbers and medical details.
  How to cover them: (three short steps)
  [ Add document ]
```

When adding isn't allowed (request closed, 5 already, waiting for the
member's agreement), the form is replaced by one line saying why.

The staff case page gets the same list, with Open and "Remove" (which asks
for a reason). Staff can't upload.

### Copy

- The nine "Never email them..." lines become: "Don't email papers to MISSION 20. If we need to see one, we'll ask you to add it to your private request
  page, with ID numbers covered."
- The privacy notice gains a documents section: what's kept (the rebuilt file
  and its label), who sees it, the rebuild, deletion within 72 hours of
  closing, no documents in the 30-day record, no storage in backups.
- The terms say what not to upload, that staff may remove a document, and
  that adding one doesn't submit anything to the military.
- The intake form doesn't change.

### Config and checks

- New limits in `caseLimits`: documents per request, bytes, pages, uploads
  per day. A unit test checks them against the migration, as for existing
  limits.
- `SUPABASE_SERVICE_ROLE_KEY` becomes required for the family portal; the
  launch gate's "family portal" group says so. MISSION 20 adds it in Vercel.
- The legal review log notes F3's copy for the second review.

### Tests

- Database: access for applicant, member, another family, staff, admin; the
  consent rule; the limits; service-role-only functions refused to signed-in
  users; the purge queues paths; staff removal writes the reason.
- Safety check, with fixture files: a photo's GPS and other metadata are
  gone; a PDF with a script and an attachment comes out with neither and the
  same page count; password-protected and over-length PDFs are refused; a
  file whose first bytes don't match is refused; an oversized image is
  refused.
- Browser: the document route needs sign-in and sends `no-store` and
  `noindex`. The full upload is checked by hand on a preview with a real
  account.

## Left to the builder

- Library choice for drawing PDF pages and building the new PDF. Use
  permissively licensed ones (not AGPL) that run on Vercel's Node runtime,
  and prove it on a preview deployment early.
- Exact dpi, JPEG quality and pixel limits, within the numbers above.
- The look of the section, using the existing portal components.
- Whether the sweep is a Vercel Schedules function or a protected path, per
  the note above.
