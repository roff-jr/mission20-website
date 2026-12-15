# Family Photography Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put six permissioned, name-blurred photos of military families on the family side of the site without changing its structure.

**Architecture:** A registry (`src/config/photos.ts`) describes each photo: crop, blur rectangles, widths, alt text and permission. A script turns the git-ignored originals into blurred, metadata-free AVIF and WebP files in `public/photos/`. A `FamilyPhoto` component renders them like `RoomStill` renders the room.

**Tech Stack:** Next.js 16.4 App Router, sharp 0.35, Vitest, Playwright, tsx.

**Spec:** `docs/superpowers/specs/2026-12-15-family-photography-design.md`

## Global Constraints

- Places and photos (supplied file names): homepage family section IMG_7030; `/family` IMG_7042; `/family/emergency-leave` IMG_7037; `/family/early-retirement` IMG_7040; `/family/separation-and-transition` IMG_7041; `/family/request` IMG_7038. IMG_7028, IMG_7032 and IMG_7034 are not used.
- Every name tape and unit patch blurred; bystanders cropped out or their faces and name tapes blurred.
- No EXIF or GPS in any served file. Unblurred originals never committed (`photos-src/` is git-ignored).
- No new pages, sections, menus or copy changes beyond each photo's alt text. No captions naming anyone.
- A photo goes after anything a page header already holds (the emergency panel, the consent note), never before it.
- Natural colour, no filters; square corners, hairline border.
- Homepage photo lazy (homepage image budget at load stays 60 KB); header photos eager.
- Copy rules: sentence case, no em dashes.

## Review Focus

1. A name tape only partly inside its blur rectangle, so letters stay readable at the edge: every blurred area is checked by eye at full size in Task 1.
2. Bystanders' faces or name tapes left at the edge of a crop: same visual check, Task 1.
3. A header photo that shifts the page as it loads: Task 2 measures layout shift on `/family`.
4. A photo path that 404s after a rename: Task 2 checks every photo loads (`naturalWidth > 0`).
5. Alt text that names someone or calls them a client: Task 1 tests alt text against the name tapes and the words "client" and "customer".

---

### Task 1: Registry, processing and the processed files

**Files:**

- Create: `src/config/photos.ts`, `src/config/photos.test.ts`, `scripts/process-photos.ts`, `scripts/process-photos.test.ts`, `public/photos/*` (generated)
- Modify: `package.json` (`"photos": "tsx scripts/process-photos.ts"`), `.gitignore` (`/photos-src/`)

**Interfaces:**

- Produces (`src/config/photos.ts`):
  - `type Rect = { left: number; top: number; width: number; height: number }` (source pixels)
  - `type PhotoSpec = { id: string; source: string; place: string; alt: string; crop: Rect; blur: readonly Rect[]; widths: readonly number[]; permission: { holder: string; confirmed: string; scope: string } }`
  - `const photos` with ids `family-home`, `family-hub`, `emergency-leave`, `early-retirement`, `transition`, `request`; `type PhotoId`
  - `const PHOTOS_DIR = "photos"`, `const photoFormats = ["avif", "webp"] as const`
  - `photoPath(id: PhotoId, width: number, format: PhotoFormat): string` → `/photos/<id>-<width>.<format>`
  - `photoSrcSet(id: PhotoId, format: PhotoFormat): string`; `photoHeight(id: PhotoId, width: number): number` (from the crop's aspect, rounded)
  - permission for every photo: `{ holder: "MISSION 20", confirmed: "2026-12-15", scope: "Written permission from the people pictured and the photographer, held by MISSION 20. Stated by MISSION 20; the releases were not seen by the developer." }`
- Produces (`scripts/process-photos.ts`): `processPhoto(spec: PhotoSpec, input: Buffer): Promise<{ width: number; format: PhotoFormat; data: Buffer }[]>`: blur each rect on the source (gaussian, sigma at least a third of the rect's shorter side, minimum 8), then crop, then resize to each width, encode AVIF (quality 55) and WebP (quality 78), no metadata kept.

- [ ] **Step 1: Copy the originals** into `photos-src/` under their supplied names (IMG_7030.jpeg, IMG_7042.jpeg, IMG_7037.jpeg, IMG_7040.jpeg, IMG_7041.jpeg, IMG_7038.jpeg) and add `/photos-src/` to `.gitignore`. Check: `git status --short` shows no `photos-src`.
- [ ] **Step 2: Failing tests.** `photos.test.ts`: every photo has a non-empty alt with no em dash, none of the name tapes seen in the photos (YOUNG, CAVISTON, CHRISTENSON, KRISTENSON), and neither "client" nor "customer"; permission holder and date set; crop inside the source size (read with sharp from `photos-src/` when present, else skipped); widths ascending and none above the crop width; at least one blur rect per photo; every `photoPath` for every width and format exists in `public/`, and each file's sharp metadata has no `exif`. `process-photos.test.ts`: a generated 400×300 image with a black-and-white striped block at (100, 100, 120, 40) and a blur rect over it comes back with the requested widths in both formats, no `exif`, and the block's pixel standard deviation at least 70% lower than before.
- [ ] **Step 3: Run** `npx vitest run src/config/photos.test.ts scripts/process-photos.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 4: Implement** the registry (alt text describes the scene, no names) and the script. Choose each crop and blur rect by looking at the source image; widths from 640 upward, capped at the crop width.
- [ ] **Step 5: Run** `npm run photos`, then look at every output at full size: each blurred area must be unreadable and no bystander face or name tape may remain. Adjust rects and repeat until clean. Then run the tests. Expected: PASS.
- [ ] **Step 6: Commit** `"Family photography: registry, processing and blurred photos"`.

### Task 2: The photos on the pages

**Files:**

- Create: `src/components/family/FamilyPhoto.tsx`
- Modify: `src/app/(site)/family/page.tsx`, `src/app/(site)/family/{emergency-leave,early-retirement,separation-and-transition,request}/page.tsx`, `src/components/home/FamilySection.tsx`, `tests/e2e/family.spec.ts`

**Interfaces:**

- Consumes: Task 1 registry and helpers.
- Produces: `FamilyPhoto({ id, priority = false, sizes, className }: { id: PhotoId; priority?: boolean; sizes?: string; className?: string })`: `<figure>` with `<picture>` (AVIF source, WebP `img`), `width`/`height` from the middle width, `alt` from the registry, `loading` eager and `fetchPriority="high"` when `priority`, else lazy; `max-w-3xl`, hairline border, square corners, no caption.

- [ ] **Step 1: Failing e2e tests** in `family.spec.ts`: for each family page, `main figure img` has the registry's alt, `loading="eager"` and `naturalWidth > 0`; on `/`, the family section's `figure img` has `loading="lazy"` and loads once scrolled into view; on `/family` the Red Cross panel comes before the photo in the document; layout shift on `/family` stays under 0.02.
- [ ] **Step 2: Build and run** `npm run build` then `npx playwright test tests/e2e/family.spec.ts --trace off`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** `FamilyPhoto` and place it: in each family `PageHeader` after any existing children (`<FamilyPhoto id=… priority className="mt-12" />`; pages with no children gain them); in `FamilySection` after the emergency line, before the category grid.
- [ ] **Step 4: Run** `npm run check`, `npm run build` and `npx playwright test --trace off`. Expected: all pass, homepage budgets unchanged.
- [ ] **Step 5: Look** at `/family`, one family page and the homepage family section at desktop and phone width (screenshots), and fix anything that looks off.
- [ ] **Step 6: Commit** `"Family photography: photos on the family pages and the homepage"`.

### Task 3: Launch gate and docs

**Files:**

- Modify: `scripts/launch-gate.ts` (section 3g), `docs/creative-direction.md` (§9), `docs/architecture.md` (ADR-026), `docs/content-workflow.md` (how to add or replace a photo)

- [ ] **Step 1: Launch gate:** a blocker for any photo without a permission record or with a missing output file (`env`-free, reads the registry and `public/`).
- [ ] **Step 2: Docs:** §9 amended as the spec says; ADR-026 records the approach and the rejected ones; the workflow says originals go in `photos-src/`, never in git, then `npm run photos` and the visual check.
- [ ] **Step 3: Run** `npm run check` and `npm run build`. Expected: PASS; the gate shows no photo blockers.
- [ ] **Step 4: Commit** `"Family photography: launch gate and docs"`, push the branch and deploy a preview.
