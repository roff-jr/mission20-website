# F3 Document Uploads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a family (and an agreed service member) add up to 5 rebuilt, ID-covered documents to an open request, which staff open through 5-minute links, all gone within 72 hours of closing.

**Architecture:** Database functions called as the signed-in person decide every upload, open and delete; only then does server code with the service role key touch two private Supabase Storage buckets. Browsers upload originals straight to an incoming bucket on a signed link; a server action rebuilds each file (images re-encoded, PDFs redrawn as page images) into a second bucket and deletes the original. A queue table plus an hourly Vercel-scheduled sweep deletes stored files the database has let go of.

**Tech Stack:** Next.js 16.4 App Router (server actions, route handlers), Supabase Postgres + Storage, supabase-js 2.119, sharp 0.35 (installed), pdfjs-dist 6.5 + @napi-rs/canvas 1.2 + pdf-lib 1.17 (new), Vitest, Playwright, Vercel Schedules.

**Spec:** `docs/superpowers/specs/2026-12-14-family-document-uploads-design.md`

## Global Constraints

- Up to 5 documents per request; PDF, JPG or PNG; up to 10 MB each; a PDF up to 20 pages.
- Staff open a document through a link that works for 5 minutes. Every opening, by anyone, goes into the request's history, which the family sees.
- Every file is gone within 72 hours of the request closing: purge window 70 hours (was 71), file sweep 30 minutes after the purge.
- The original file name is never stored. `label`: 1 to 80 characters, with the same identifier check as the request summary.
- The service role key never reaches the browser; every decision about who may do what is made by a database function called as the signed-in person first.
- The site's security policy allows the Supabase storage host on the upload page only; the planning console keeps "itself only".
- PDF and image libraries must be permissively licensed (not AGPL) and run on Vercel's Node runtime.
- No document, label or count goes into the 30-day closed-request record.
- Staff can't upload. No previews or thumbnails.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (AGENTS.md). Copy follows the project's writing rules: sentence case, no em dashes.
- Database tests run by pasting the file into the Supabase `execute_sql` tool for project `lceeemcklrehnwbnqmxd`; each test file ends `select '<name> tests passed' as result; rollback;`.

## Review Focus

1. **A tab closed mid-upload** leaves a row in `waiting` or `checking`. The family should see "Checking…" for at most an hour, then "This upload was interrupted. Add it again." The sweep test in Task 2 pins it.
2. **A phone photo renamed or mislabeled** (PNG bytes called `.jpg`, a HEIC file) must be refused as "This isn't a PDF, JPG or PNG", never half-processed. Task 3 pins the first-bytes check.
3. **A huge but legitimate image** (a 9 MB, 12,000 × 4,000 phone panorama, 48 megapixels) must come out scaled to 3,000 px on its longer side without exhausting the function's memory, while a decompression bomb is refused. Task 3 pins both.
4. **Double-clicking "Add document"** must not create two rows from one file or rebuild one file twice. Starting the check twice fails the second time. Task 1 pins it.
5. **Opening a document someone just deleted** (from a page loaded earlier) must give a plain "This document is no longer here" page, not an error. Tasks 1 and 5 pin it.

---

### Task 1: Documents in the database, for families and staff

**Files:**

- Create: `supabase/migrations/0007_family_documents.sql`
- Create: `supabase/tests/family_documents.sql`
- Modify: `src/config/family-cases.ts`, `src/config/family-cases.test.ts`, `src/lib/supabase/database.types.ts`

**Interfaces:**

- Produces (SQL, all `security definer`, `search_path = ''`, errors raised as short codes like the existing functions):
  - Table `public.family_documents(id uuid pk default gen_random_uuid(), case_id uuid not null references public.family_cases on delete cascade, uploaded_by uuid references auth.users on delete set null, uploader_kind text check in ('applicant','member'), label text not null check 1..80 and the summary's identifier patterns, status text not null default 'waiting' check in ('waiting','checking','ready','rejected'), reject_reason text check null or in ('not-supported','too-large','too-many-pages','password','unreadable','interrupted'), mime text check null or in ('application/pdf','image/jpeg','image/png'), bytes integer, pages integer, created_at, ready_at)`. RLS: select where `private.family_access(case_id) is not null`. No write grants.
  - `family_case_events`: `kind` check adds `'document'`; new columns `document_action text check null or in ('added','opened','deleted','removed')` and `document_label text`.
  - Storage buckets inserted into `storage.buckets`: `family-uploads-incoming` (private, 10485760 bytes, pdf/jpeg/png) and `family-documents` (private, 26214400 bytes, pdf/jpeg). No `storage.objects` policies.
  - `public.begin_family_document(p_case_id uuid, p_label text, p_mime text, p_bytes integer) returns uuid`. Caller is the applicant or the agreed member (`member_id`); request open; consent not in ('pending','declined','expired','withdrawn'); fewer than 5 rows not `rejected`; under 10 rows by this uploader in the last day; mime allowed; bytes 1..10485760. Errors: `not-found`, `case-closed`, `consent-required`, `too-many-documents`, `too-many-uploads`, `not-supported`, `too-large`; label failures surface as SQLSTATE 23514.
  - `public.start_family_document_check(p_id uuid) returns table (case_id uuid, mime text)`. Uploader only, `waiting` → `checking`. Errors: `not-found`, `not-waiting`.
  - `public.open_family_document(p_id uuid) returns text`. Anyone with `family_access`, status `ready`; returns the clean path `<case_id>/<id>.pdf|.jpg`; writes a `document` event (`opened`, label, actor). Error `not-found` for missing, deleted or not-ready.
  - `public.delete_family_document(p_id uuid) returns void`. Uploader only, works on closed requests too; queues both paths (Task 2's queue); deletes the row; writes `deleted`.
  - `public.staff_remove_family_document(p_id uuid, p_reason text) returns void`. Assigned staff or admin; reason 1..300 chars into `note`; queues, deletes, writes `removed`.
  - Granted to `authenticated`, revoked from `public, anon`.
- Produces (TS, `src/config/family-cases.ts`): `caseLimits.documentsPerCase = 5`, `documentBytes = 10 * 1024 * 1024`, `documentPages = 20`, `documentUploadsPerDay = 10`, `documentLinkSeconds = 300`, `documentLabelMax = 80`; `export const documentRejectReasons = ["not-supported","too-large","too-many-pages","password","unreadable","interrupted"] as const; export type DocumentRejectReason`.

Task 2 creates the queue table; build Tasks 1 and 2 into one migration file if that's simpler, but keep the two test sections.

- [ ] **Step 1: Write the failing database tests** in `supabase/tests/family_documents.sql`, reusing `family_access.sql`'s cast (A applicant, B other family, M member, S1/S2 staff, ADM admin) and its `set_config('request.jwt.claims', …)` pattern. Assertions, each raising `FAIL …`:
  - A begins a document on her emergency-leave request and gets an id; status `waiting`.
  - A cannot begin on the retirement request before M agrees (`consent-required`); after M agrees, M can.
  - B: `begin` → `not-found`; B selects no `family_documents` rows.
  - A sixth non-rejected document → `too-many-documents`; an 11th begin in a day → `too-many-uploads`.
  - `p_bytes = 10485761` → `too-large`; `p_mime = 'image/heic'` → `not-supported`; a label containing `123-45-6789` → SQLSTATE 23514.
  - `start_family_document_check` twice on one id: the first returns the case id, the second raises `not-waiting`. M can't start A's (`not-found`).
  - `open_family_document` on a `waiting` row → `not-found`; on a row set `ready` (as postgres) returns `<case_id>/<id>.pdf` and adds a visible `document`/`opened` event.
  - A deletes her document after the request is closed; the row is gone, a `deleted` event exists, and `open_family_document` on it → `not-found`.
  - S2 can't `staff_remove_family_document` on S1's request (`not-found`); S1 removes with reason "It showed an ID number"; the family sees the event with that note.
- [ ] **Step 2: Run it** with `execute_sql`. Expected: an error, `relation "public.family_documents" does not exist`.
- [ ] **Step 3: Write `0007_family_documents.sql`** with the table, events change, buckets and the six functions above, then apply it with `apply_migration` (name `family_documents`).
- [ ] **Step 4: Run the tests.** Expected: `family documents tests passed`. Also run `family_access.sql` again; expected `family access tests passed`.
- [ ] **Step 5: Add the limits to `caseLimits`** and a test in `family-cases.test.ts` that reads the migrations and finds `>= ${documentsPerCase}`, `>= ${documentUploadsPerDay}`, `${documentBytes}` and `between 1 and ${documentLabelMax}`, and that the `reject_reason` check list equals `documentRejectReasons`. Run `npx vitest run src/config`. Expected: PASS.
- [ ] **Step 6: Update `database.types.ts`** for the table, the event columns and the six functions (or regenerate with `generate_typescript_types` and keep the file's formatting). Run `npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 7: Commit** `git commit -m "F3: documents table and family functions"`.

### Task 2: Deletion queue, service-only functions and the schedule

**Files:**

- Modify: `supabase/migrations/0007_family_documents.sql` (or create `0008_family_document_retention.sql`), `supabase/tests/family_documents.sql`, `src/lib/supabase/database.types.ts`, `src/config/family-cases.test.ts`

**Interfaces:**

- Consumes: Task 1's table and paths.
- Produces (granted to `service_role` only; revoked from `public, anon, authenticated`):
  - `private.storage_deletions(id bigint identity pk, bucket text not null, path text not null, queued_at timestamptz default now())`, used by Task 1's delete functions.
  - `public.complete_family_document(p_id uuid, p_mime text, p_bytes integer, p_pages integer) returns void`: `checking` → `ready`, sets `ready_at`, writes `added` with `actor_id = uploaded_by`.
  - `public.reject_family_document(p_id uuid, p_reason text) returns void`: → `rejected` with the reason; queues the incoming path.
  - `public.family_document_deletions(p_limit integer) returns table (id bigint, bucket text, path text)`.
  - `public.family_document_deletions_done(p_ids bigint[]) returns void`.
  - `public.sweep_stale_family_documents() returns integer`: `waiting`/`checking` older than 1 hour → `rejected`/`interrupted`, incoming path queued; `rejected` older than 24 hours → row deleted.
  - `private.purge_closed_family_cases` queues both paths of each document of a request it deletes; the `family-case-retention` job uses `interval '70 hours'`.
  - `public.withdraw_family_consent` also queues and deletes documents with `uploader_kind = 'member'`.

- [ ] **Step 1: Add failing tests** to `family_documents.sql`:
  - As `authenticated`, calling each service function raises `insufficient_privilege`.
  - `set local role service_role`: `complete_family_document` on a `checking` row → `ready`, and an `added` event exists; on a `waiting` row → `not-checking`.
  - A row `checking` with `created_at` 2 hours ago, swept → `rejected`/`interrupted`, and `private.storage_deletions` holds `family-uploads-incoming`, `<case>/<id>`.
  - A request closed 71 hours ago with one ready document: `purge_closed_family_cases(interval '70 hours')` deletes it and queues `family-documents`, `<case>/<id>.pdf`.
  - M uploads on the retirement request, then withdraws: M's document is gone and queued; A's stays.
  - `family_document_deletions(1000)` returns the queued rows; `family_document_deletions_done(ids)` empties them.
- [ ] **Step 2: Run** with `execute_sql`. Expected: FAIL (functions missing).
- [ ] **Step 3: Write the SQL** and apply it (reschedule `family-case-retention` with the same name and `interval '70 hours'`).
- [ ] **Step 4: Run** `family_documents.sql` and `family_access.sql`. Expected: both pass. Update `family_access.sql`'s purge call to `interval '70 hours'` if it asserts the window.
- [ ] **Step 5: Update the schedule unit test** in `family-cases.test.ts` so the purge hours + 1 ≤ `closedRetentionHours` still holds with 70; run `npx vitest run src/config`. Expected: PASS.
- [ ] **Step 6: Update types**, run `npx tsc --noEmit`, and **commit** `"F3: deletion queue, service functions, 70-hour purge"`.

### Task 3: The safety check (rebuild)

**Files:**

- Create: `src/lib/family/documents/rebuild.ts`, `src/lib/family/documents/rebuild.test.ts`
- Modify: `package.json` (add `pdfjs-dist@6.5.438`, `@napi-rs/canvas@1.2.1`, `pdf-lib@1.17.1` as exact versions), `next.config.ts` (`serverExternalPackages` for `@napi-rs/canvas` and `pdfjs-dist` if the build needs it)

**Interfaces:**

- Consumes: `caseLimits.documentBytes`, `documentPages`.
- Produces:
  - `export type DeclaredMime = "application/pdf" | "image/jpeg" | "image/png"`
  - `export type Rebuilt = { ok: true; bytes: Uint8Array; mime: "application/pdf" | "image/jpeg"; pages: number } | { ok: false; reason: Exclude<DocumentRejectReason, "interrupted"> }`
  - `export async function rebuildDocument(input: Uint8Array, declared: DeclaredMime): Promise<Rebuilt>`
  - Constants in the file: longer side ≤ 3000 px, JPEG quality 85, PDF pages drawn at 150 dpi, input pixel limit 50,000,000.

- [ ] **Step 1: Write the failing tests** in `rebuild.test.ts`, building every fixture in the test (sharp for images, pdf-lib for PDFs; no binary fixtures):
  - `strips metadata from a photo`: a 64×48 JPEG with EXIF (including GPS) → `ok`, mime `image/jpeg`, and `(await sharp(out.bytes).metadata()).exif` is `undefined`.
  - `re-saves a PNG as JPEG`: → `ok`, mime `image/jpeg`, pages 1.
  - `scales a large photo`: 4000×3000 → output width 3000, height 2250.
  - `scales a panorama`: 12000×4000 → output 3000×1000.
  - `refuses a decompression bomb`: a 20000×20000 single-colour PNG → `{ ok: false, reason: "unreadable" }`.
  - `refuses bytes that don't match the type`: PNG bytes declared `application/pdf`, and PDF bytes declared `image/jpeg` → `not-supported`.
  - `refuses over 10 MB`: 10,485,761 bytes → `too-large` without decoding.
  - `redraws a PDF without its script or attachment`: a 2-page pdf-lib PDF with an OpenAction JavaScript and an attached file → `ok`, pages 2, and the output bytes contain neither `/JavaScript` nor `/EmbeddedFile`.
  - `refuses a long PDF`: 21 pages → `too-many-pages`.
  - `refuses a password-protected PDF`: a hand-built minimal PDF whose trailer has a `/Encrypt` dictionary → `password`.
  - `refuses garbage`: `%PDF-1.7` followed by random bytes → `unreadable`.
- [ ] **Step 2: Run** `npx vitest run src/lib/family/documents`. Expected: FAIL, module not found.
- [ ] **Step 3: Install the three libraries** (exact versions) and implement `rebuildDocument`: check size, then first bytes (`%PDF-`, `FF D8 FF`, `89 50 4E 47`); images through sharp with `limitInputPixels`, `.rotate()`, resize `fit: "inside"`, `.jpeg({ quality: 85 })` (sharp drops metadata unless told to keep it); PDFs through pdfjs-dist's legacy build onto @napi-rs/canvas page by page, then each page image into a new pdf-lib document. Map pdf.js `PasswordException` to `password`, any other failure to `unreadable`.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Prove it builds:** `npm run build`. Expected: success. Note any `serverExternalPackages` change in `next.config.ts`.
- [ ] **Step 6: Commit** `"F3: rebuild uploaded files before anyone opens them"`.

### Task 4: Storage access on the server

**Files:**

- Create: `src/lib/family/documents/paths.ts`, `paths.test.ts`, `storage.ts`, `queries.ts`
- Modify: `src/lib/env/schema.ts` (add `CRON_SECRET: z.string().min(32).optional()`), `scripts/launch-gate.ts` ("family portal documents" group: `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`)

**Interfaces:**

- Produces:
  - `paths.ts` (pure): `incomingPath(caseId: string, docId: string): string` → `<caseId>/<docId>`; `documentPath(caseId: string, docId: string, mime: "application/pdf" | "image/jpeg"): string` → `.pdf` or `.jpg`; `export const BUCKETS = { incoming: "family-uploads-incoming", documents: "family-documents" } as const`.
  - `storage.ts` (`import "server-only"`; a supabase-js client created with `SUPABASE_SERVICE_ROLE_KEY`, `auth: { persistSession: false }`): `documentsConfigured(): boolean`; `createUploadLink(path: string): Promise<{ signedUrl: string } | null>`; `downloadIncoming(path: string): Promise<Uint8Array | null>`; `saveDocument(path: string, bytes: Uint8Array, mime: string): Promise<boolean>`; `removePaths(bucket: string, paths: string[]): Promise<boolean>`; `viewLink(path: string, seconds: number): Promise<string | null>`; `serviceRpc` helpers for Task 2's functions.
  - `queries.ts` (`server-only`, portal client): `export type DocumentRow = Row<"family_documents">`; `caseDocuments(caseId: string): Promise<DocumentRow[]>` ordered by `created_at`.

- [ ] **Step 1: Failing tests** in `paths.test.ts`: the two path functions' exact outputs; `documentPath(…, "image/jpeg")` ends `.jpg`; a case id containing `/` or `..` throws.
- [ ] **Step 2: Run** `npx vitest run src/lib/family/documents/paths.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the three files and the env and launch-gate changes. The launch gate's test (if any) covers the new group.
- [ ] **Step 4: Run** `npm run check`. Expected: PASS.
- [ ] **Step 5: Commit** `"F3: server-side storage access"`.

### Task 5: Upload, open and delete

**Files:**

- Create: `src/app/(account)/portal/documents-actions.ts`, `src/app/(account)/portal/documents/[id]/route.ts`
- Modify: `src/lib/security/headers.ts`, `src/lib/security/headers.test.ts`, `next.config.ts`, `src/app/(account)/staff/actions.ts`, `tests/e2e/portal.spec.ts`

**Interfaces:**

- Consumes: Tasks 1, 2 (functions), 3 (`rebuildDocument`), 4 (storage, paths).
- Produces:
  - `beginDocumentAction(reference: string, input: { label: string; mime: string; bytes: number; covered: boolean }): Promise<BeginResult>` with `type BeginResult = { status: "upload"; docId: string; uploadUrl: string } | { status: "error"; code: BeginError }` and `type BeginError = "covered" | "not-allowed" | "case-closed" | "consent-required" | "too-many-documents" | "too-many-uploads" | "not-supported" | "too-large" | "label" | "unavailable" | "failed"`. `covered` is the redaction tick; without it the action refuses before calling the database.
  - `finishDocumentAction(docId: string): Promise<{ status: "ready" } | { status: "rejected"; reason: DocumentRejectReason } | { status: "failed" }>`: `start_family_document_check` as the person → download → `rebuildDocument` → save → queue and remove the original → `complete_family_document`, or `reject_family_document`; staff get `notifyStaff("activity", …)` on ready; `revalidatePath` of the request page.
  - `deleteDocumentAction(reference: string, docId: string): Promise<{ status: "done" | "failed" }>`.
  - `staffRemoveDocumentAction(reference: string, docId: string, _: StaffState, data: FormData): Promise<StaffState>` in `staff/actions.ts`, reason from field `reason`; family gets `notifyFamily(…)`.
  - Route `GET /portal/documents/[id]`: `requireViewer` → `open_family_document` → `viewLink(path, caseLimits.documentLinkSeconds)` → 302. Missing or not ready → the account group's not-found page.
  - `contentSecurityPolicy({ …, connectToStorage?: string })` adds that origin to `connect-src`; `next.config.ts` sends that policy for `/portal/cases/:reference` only, with the origin from `SUPABASE_URL`.

- [ ] **Step 1: Failing tests:** in `headers.test.ts`, `connect-src` with `connectToStorage: "https://x.supabase.co"` is `["'self'", "https://x.supabase.co"]`, and the default stays `["'self'"]`; in `portal.spec.ts`, `GET /portal/documents/00000000-0000-4000-8000-000000000000` signed out redirects to sign-in with `no-store` and `noindex`, and `/` still sends `connect-src 'self'` only.
- [ ] **Step 2: Run** `npx vitest run src/lib/security` and the portal spec. Expected: FAIL.
- [ ] **Step 3: Implement** the actions, route, CSP option and per-route header. Map database codes the way `portal/actions.ts` does (`dbCode`); a 23514 on `begin` is `label`.
- [ ] **Step 4: Run** `npm run check` and `npx playwright test tests/e2e/portal.spec.ts --trace off`. Expected: PASS.
- [ ] **Step 5: Commit** `"F3: upload, open and delete documents"`.

### Task 6: Documents on the family's request page

**Files:**

- Create: `src/components/portal/DocumentList.tsx`, `src/components/portal/DocumentUpload.tsx`
- Modify: `src/copy/portal.ts`, `src/components/portal/CaseParts.tsx` (History), `src/app/(account)/portal/cases/[reference]/page.tsx`

**Interfaces:**

- Consumes: Task 4 `caseDocuments`, Task 5 actions.
- Produces: `documentsCopy` in `src/copy/portal.ts`; `History` accepts `people: { applicantId: string | null; memberId: string | null }` to name who acted on a document.

Copy (exact):

- Heading "Documents"; counter `${n} of 5`; intro "Add a paper when we ask for one, or when it's what your question is about."
- Form: "Add a document"; label field "What is it?" (help "A few words, such as Letter from the personnel office. No names or numbers."); file field "File" (help "PDF, JPG or PNG, up to 10 MB"); tick "I've covered or removed Social Security and ID numbers, account numbers and medical details."; button "Add document"; busy states "Uploading" and "Checking".
- How to cover them: "Photo or scan: cover each number with paper before you take the picture." / "PDF: print it, cover the numbers, then scan or photograph the page." / "Look at it before you add it. If you can still read a number, cover it again."
- Statuses: "Checking…", "Ready", and rejections: not-supported "This isn't a PDF, JPG or PNG." too-large "This file is over 10 MB." too-many-pages "This PDF has more than 20 pages." password "This PDF is password-protected. Save a copy without a password and add that." unreadable "We couldn't read this file." interrupted "This upload was interrupted. Add it again."
- Not allowed: closed "This request is closed, so no more documents can be added." full "This request already has 5 documents. Delete one to add another." consent "Documents about the service member's retirement or separation can be added once they agree."
- History: `${who} added "${label}"`, `${who} opened "${label}"`, `${who} deleted "${label}"`, `MISSION 20 removed "${label}"` (with the reason as the note); `who` is "You", "Family member", "Service member" or "MISSION 20".

- [ ] **Step 1: Failing test:** a unit test that every `documentRejectReasons` value has copy in `documentsCopy.reasons`, and that no copy string contains "—".
- [ ] **Step 2: Run** `npx vitest run src/copy`. Expected: FAIL.
- [ ] **Step 3: Implement** the copy, the two components (upload: browser checks type and size first, `fetch(uploadUrl, { method: "PUT", headers: { "content-type": file.type }, body: file })`, then `finishDocumentAction`; progress announced in a live region), the History lines and the page section between Messages and History.
- [ ] **Step 4: Run** `npm run check`. Expected: PASS.
- [ ] **Step 5: Commit** `"F3: documents on the family's request page"`.

### Task 7: Documents in the staff console

**Files:**

- Modify: `src/app/(account)/staff/cases/[reference]/page.tsx`, `src/copy/portal.ts` (staff copy), `src/components/portal/DocumentList.tsx` (a `staff` variant)

**Interfaces:**

- Consumes: Task 5 `staffRemoveDocumentAction`, Task 6 `DocumentList`.

Copy: section "Documents"; "Open"; "Remove"; reason field "Why it's being removed" (help "The family sees this. For example: It showed an ID number."); staff reminder "Open a document only to answer this request. Remove anything that shows an ID number, an account number or medical details."

- [ ] **Step 1: Implement** the section (Open for `ready` rows, Remove with reason for the assigned staff member or an administrator; no upload form).
- [ ] **Step 2: Run** `npm run check`. Expected: PASS.
- [ ] **Step 3: Commit** `"F3: documents in the staff console"`.

### Task 8: The hourly sweep

**Files:**

- Create: `src/app/api/family-documents/sweep/route.ts`, `vercel.json`

**Interfaces:**

- Consumes: Task 2 service functions, Task 4 `removePaths`.
- Produces: `POST /api/family-documents/sweep`, which requires `Authorization: Bearer ${CRON_SECRET}` (401 otherwise), calls `sweep_stale_family_documents()`, then repeats `family_document_deletions(1000)` → `removePaths` per bucket → `family_document_deletions_done(ids)` until empty or 25 seconds pass, then lists `family-uploads-incoming` and removes objects older than 3 hours with no `waiting` row. Returns `{ swept, deleted }`. `vercel.json` declares schedule `family-document-sweep`, `"schedule": "53 * * * *"`, `"path": "/api/family-documents/sweep"`, `"requestMethod": "POST"`.

- [ ] **Step 1: Failing test** in `tests/e2e/portal.spec.ts`: POST without the header returns 401 and does nothing.
- [ ] **Step 2: Run it.** Expected: FAIL (404).
- [ ] **Step 3: Implement** the route and `vercel.json`. Before relying on the schedule, check Vercel's Schedules docs for how a path schedule authenticates; if it sends something other than the bearer header, match it.
- [ ] **Step 4: Run** the spec and `npm run check`. Expected: PASS.
- [ ] **Step 5: Commit** `"F3: hourly file sweep"`.

### Task 9: Site copy, legal pages and docs

**Files:**

- Modify: `src/copy/family.ts` (the "Never email them…" line), `src/copy/legal.ts`, `tests/e2e/*.spec.ts` that assert the old line, `docs/family-portal.md`, `docs/data-retention.md`, `docs/legal-review.md`, `docs/architecture.md`

- [ ] **Step 1: Replace the line** everywhere it renders with: "Don't email papers to MISSION 20. If we need to see one, we'll ask you to add it to your private request page, with ID numbers covered." Grep the built pages afterwards for "no secure way to receive them": expected none.
- [ ] **Step 2: Privacy notice:** a "Documents you add" section covering what's kept (the rebuilt file and its label, never the original or its name), who can open it, the rebuild, deletion within 72 hours of closing, none in the 30-day record, files not in backups. **Terms:** what not to upload, that staff may remove a document, that adding one submits nothing to the military.
- [ ] **Step 3: Docs:** runbook (buckets, service role key, `CRON_SECRET`, the sweep, how to check it ran), retention table rows, legal review log entry ("F3 copy for the second review"), ADR line.
- [ ] **Step 4: Run** `npm run check`, `npm run build`, `npx playwright test --trace off`. Expected: all pass; the launch gate lists the new env group.
- [ ] **Step 5: Commit** `"F3: copy, legal pages and docs"`.

### Task 10: Prove it on a preview

- [ ] **Step 1:** MISSION 20 adds `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` to Vercel (preview and production). Confirm with `filter_project_envs` (names only).
- [ ] **Step 2:** Deploy a preview. With a real account: add a JPG with location data, a 2-page PDF, a PNG renamed `.pdf`; check statuses, open each (the link stops working after 5 minutes), delete one, and as staff remove one with a reason. Expected: matches the spec; the history shows each opening.
- [ ] **Step 3:** Call the sweep route with the secret; expected 200 and the deleted file's objects gone from both buckets (check in Supabase).
- [ ] **Step 4:** Run `get_advisors` (security). Expected: no new findings beyond the documented ones.
- [ ] **Step 5:** Update the legal review pack's text tabs and change table for F3, export the Word copy, push, and report.
