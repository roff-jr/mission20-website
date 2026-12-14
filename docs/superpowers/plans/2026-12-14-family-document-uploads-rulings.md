# F3 document uploads: decisions made while building

Every call made on MISSION 20's behalf while executing `2026-12-14-family-document-uploads.md`, in order, each with why and what it costs if wrong. Then the small issues found in the final review and left for later.

## Rulings

- T1 → T2: T1's delete/remove functions queue into private.storage_deletions, which the plan puts in T2. Ruling: create the queue table in T1's migration (0007); T2's service functions go in 0008 — a function can't reference a table that doesn't exist yet — cost if wrong: none, same table either way.
- Task 1: Ruling: run family_access.sql once at the end of Task 2 instead of after Task 1 — Task 2 changes purge and withdrawal, which that file covers, so one run checks both — cost if wrong: a Task 1 regression in old behaviour is caught one task later.
- Task 1: Ruling: the vocabulary test's check-list helper now reads family_cases columns only (0002 column, or a later family_cases_<col>_check) — the documents table's own status list was being picked up — cost if wrong: none; same checks.
- Task 2: Ruling: schedule test tightened from purge hours + 1 to + 2 <= 72 — the plan's check passes at 71 as well, so it could not catch the regression 0008 fixes; the sweep's hour is part of the 72-hour promise — cost if wrong: a stricter test than needed, nothing in production.
- Task 2: Ruling: sweep test runs the sweep as service_role, then checks as owner — service_role has no usage on schema private, which made the check (not the code) fail — test-only change.
- Task 2: Ruling: docs (family-portal, architecture, data-retention) updated from 71 to 70 hours in this task — they described the window this migration changes — none.
- Task 3: Ruling: sharp moved from devDependencies to dependencies (now ^0.35.6) — the rebuild runs it in production functions — cost if wrong: none.
- Task 3: Ruling: engines.node raised to >=22.13 — pdfjs-dist 6.5.438 requires it — cost if wrong: none; local and Vercel are newer.
- Task 3: Ruling: transparent PNGs are flattened onto white, with a test — JPEG has no alpha and sharp would make transparent areas black, hiding dark text on scans — cost if wrong: none.
- Task 3: Ruling: the type check compares the full 8-byte PNG signature, and the test also covers PNG bytes declared JPEG and a HEIC header (Review Focus 2) — stricter than the brief's 4 bytes — none.
- Task 3: Ruling: sharp failOn "error" instead of its default "warning" — phone JPEGs with a harmless libjpeg warning would otherwise be refused as unreadable — cost if wrong: a slightly damaged image is accepted and rebuilt (still decoded and re-encoded).
- Task 3: Ruling: PDF pages drawn at 150 dpi but capped at 3000 px on the longer side, and pdf.js maxImageSize = 50 MP — a page with a huge media box or an embedded image bomb can't exhaust memory — none.
- Task 3: Ruling: rebuilt PDFs are saved without object streams — keeps their dictionaries plain so the "no /JavaScript, no /EmbeddedFile" check is meaningful — cost: slightly larger files.
- Task 3: Ruling: serverExternalPackages (pdfjs-dist, @napi-rs/canvas) and outputFileTracingIncludes for /portal/** added now, though the build passes without them while nothing imports the rebuild — pdf.js imports its worker by relative path and reads data folders with fs at run time; the preview in Task 10 is where this is proven — cost if wrong: discovered at Task 10.
- Task 3: Ruling: added a check that redrawn pages contain the text — mutation-checked (fails at "expected 0 to be greater than 240" with rendering removed). Found pdf.js 6 draws standard fonts without the standard_fonts folder; the folders still ship for CMaps, the JBIG2/JPX wasm decoders and ICC profiles — none.
- Task 4: Ruling: path ids must be UUIDs (lower-cased), not just free of "/" and ".." — the database builds the same paths from uuid::text, so anything else is a bug; also matches its lower case — none.
- Task 4: Ruling: added a CRON_SECRET schema test (RED: "expected '' to match /CRON_SECRET/") and an envGroups.familyDocuments entry — the brief named only the schema and launch gate — none.
- Task 4: Ruling: corrected the portal client's header comment, which said no service role key exists anywhere in the portal — false after F3 — none.
- Task 4: Ruling: .superpowers added to .prettierignore — prettier --check read the git-ignored plan workspace and failed npm run check — none.
- Task 4: Ruling: saveDocument uses cacheControl "0" — rebuilt files are private and deleted on schedule; nothing should cache them past a signed link — cost: none (each open makes a fresh link anyway).
- Task 5: Ruling: migration 0009 (not in the plan) — 0008's complete queued nothing and reject/sweep queued only the original, so a rebuilt file saved before a failure, or an original whose direct delete failed, outlived the 72-hour promise (rows are deleted after 24 h, so the purge can't find them). Complete now queues the original; reject and sweep use queue_family_document_files (all three paths). RED: complete_queues_original=false, sweep_queues_rebuilt=false, reject_paths=1; GREEN: family_documents.sql passed — cost if wrong: a few extra no-op deletions per document.
- Task 5: Ruling: a missing or not-ready document redirects to /portal?document=gone (staff: /staff?document=gone) with a plain notice, instead of "the account group's not-found page" — that page doesn't exist, and a bare 404 is the error Review Focus 5 rules out; matches the existing ?withdrawn=1 notice — cost if wrong: the person lands on their list instead of the request.
- Task 5: Ruling: rejectDocument accepts "interrupted" — the finish action uses it when the original never arrived or the rebuilt file couldn't be saved or completed, and begin uses it when no upload link could be made, so a dead row doesn't count towards the 5 — none.
- Task 5: Ruling: deleteDocumentAction and staffRemoveDocumentAction also delete the files at once (removeDocumentFiles), not only through the queue — "delete" should mean now; the queue still covers failures — none.
- Task 5: Ruling: the label and the staff removal reason go through messageSchema (cleaned, identifier check) before the database — the family sees both — cost: none; the database checks again.
- Task 5: Ruling: "reason-required" added to staffCopy.errors now (Task 7 owns the rest of the staff copy) — StaffState codes are typed by that object — none.
- Task 5: Ruling: storageOrigin in next.config is computed after validateEnv — a malformed SUPABASE_URL would otherwise throw a raw URL error before the readable message — none.
- Task 6: Ruling: History's people also carry viewerId and applicantIsMember (relationship "self") — "You" needs the viewer, and someone asking about their own service shouldn't be called "Family member" — none.
- Task 6: Ruling: copy beyond the plan's exact strings — upload error codes (covered, not-allowed, too-many-uploads, label, unavailable, failed, file), delete with a confirm step ("Delete “X”? This can't be undone." / "Keep it"), the "gone" notice, empty list, "Added “X”. MISSION 20 can open it now." — the plan named the states but not these words — cost: wording the reviewer may change.
- Task 6: Ruling: labels in history and buttons use curly quotes (“ ”), as the rest of the site's copy does; the plan wrote straight quotes — none.
- Task 6: Ruling: DeleteDocumentButton lives in DocumentUpload.tsx (the plan's client file) rather than a third file; delete shows for the uploader's ready or refused documents, not while checking — avoids racing the rebuild — none.
- Task 6: Ruling: the copy test also type-checks Record<BeginError, string> and the counter/size strings against caseLimits — none.
- Task 7: Ruling: Remove sits in a native <details> per document instead of an always-open form — five reason boxes at once would bury the list; the Disclosure component is a heading-level drawer, too heavy for a row — none.
- Task 7: Ruling: Remove is offered to canEdit (assigned or admin) on closed requests too — staff_remove_family_document allows it, and a request that closed with an ID number showing still needs it gone — none.
- Task 7: Ruling: /staff reads searchParams for the ?document=gone notice (the Task 5 route sends staff there) — none.
- Task 8: Ruling: kept the plan's path target (POST /api/family-documents/sweep with CRON_SECRET) though the vercel-schedules skill prefers a private function target — for a Next.js App Router route the function's build-output name and Next's own public route can only be checked with `vercel build`, which this container can't run against the project; the skill confirms path schedules send "Authorization: Bearer <CRON_SECRET>", which the route checks in constant time — cost if wrong: the endpoint stays publicly reachable behind a ≥32-character secret; revisit at launch (switch to handleSchedule + function target, same schedule name).
- Task 8: Ruling: the leftover pass deletes every incoming original older than 3 hours, without the "no waiting row" lookup — rows waiting over 1 hour are already swept in step 1 and upload links last 2 hours, so no live upload is that old — none.
- Task 8: Ruling: storage refusing a whole batch stops the loop (tries again next hour) rather than spinning until the 25 s budget — none.
- Task 9: Ruling: privacy wording on openings says "the request's history records it" rather than "who opened it" — staff openings show as "MISSION 20", not a person — none.
- Task 9: Ruling: privacy states document files aren't in the daily database backups but descriptions can be (they're table rows) — Storage objects aren't in Supabase's database backups (checked earlier in Supabase docs); labels are in family_documents — none.
- Task 9: Ruling: ADR-024's "no service role key" and "browser never talks to Supabase" bullets now name the document exception and point to the new ADR-025, which also records the path-schedule decision to revisit — none.
- Task 9: Ruling: added an e2e check that the privacy notice has "Documents you add" and "We never keep the original or its file name." — none.
- Final: Ruling: "covered" tick is enforced only in the action's input, not provable server-side — it's the family's attestation by design; the DB still refuses identifiers in labels — none.
- Final: Ruling: unassigned-queue staff can open a request's documents before claiming it — same read rule as the request itself (family_access), and every opening is in the family's history — cost if wrong: one RLS/function change.

## Deferred minors

- the upload button's own loading status and the form's live region both say "Uploading"/"Checking", so screen readers hear it twice.
- the quiet Delete on a refused document sits indented by its own padding.
- sharp.cache(false) is process-wide, so it also turns off sharp's cache for anything else in the same server process (only matters for `next start`; Vercel optimizes images elsewhere).
- open_family_document records an opening even if the storage link then fails to generate (rare; the person is sent to the "gone" notice).

## Still to prove on a preview

- Real uploads, opening, deleting, staff removal and the sweep against storage: waiting on `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` in Vercel.
- Whether Supabase Storage accepts the browser's upload to a signed link with no API key header, and its CORS.
