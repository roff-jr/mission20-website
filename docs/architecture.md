# MISSION 20 — Architecture

Version 1.1, Phase 02, 28 NOV 2026

This document records how the site is built and why. Decisions are numbered
(ADR-nnn) so later phases can refer to them. When a decision changes, add a new
ADR that supersedes the old one rather than editing history.

---

## Stack

| Layer      | Choice                                                   | Notes                                                 |
| ---------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Framework  | Next.js 16.4 (App Router, Turbopack), React 19           | Cache Components and Partial Prefetching enabled      |
| Language   | TypeScript (strict)                                      | Typed routes enabled                                  |
| Styling    | Tailwind CSS 4.3                                         | Theme generated from `src/design/tokens.ts`           |
| Validation | Zod 4                                                    | Content, environment and (later) form input           |
| Content    | MDX files in `/content` with YAML front matter           | Typed loader, no CMS in the MVP                       |
| Unit tests | Vitest 5                                                 | `src/**/*.test.ts`                                    |
| End-to-end | Playwright 1.63 + axe-core                               | Desktop and mobile, against the production build      |
| Hosting    | Vercel                                                   | Static output, security headers from `next.config.ts` |
| Backend    | Supabase, only where needed                              | Contact requests (Phase 07). Nothing else in the MVP  |
| 3D         | three.js 0.187 (plain WebGL renderer, no React renderer) | Live tier only, loaded on demand (ADR-017)            |

## Directory map

```
content/                    Benefits, resources, glossary (MDX) and reviewers.yaml
docs/                       Creative direction, architecture, content workflow
scripts/                    generate (tokens, icon), render-stills, generate-ltc, check-content, check-copy, launch-gate
src/
  3d/                       The room: dimensions, lighting states, camera shots, tiers, stills (pure data)
    scene/                  The three.js rig, materials, procedural textures, shaders, the figure
    RoomCanvas.tsx          The live scene (dynamic import, full and lite tiers only)
  app/                      Sitemap, robots, manifest, icon
    (site)/                 Every public page (all static)
    (account)/              Family portal and staff console (per request, private)
    render/room/            Stills renderer (development and previews only)
  components/
    brand/                  Logo (all lockups), Mark, RoomDrawing (diagram)
    room/                   RoomStill (picture), RoomStage (poster, then the live scene)
    dataviz/                ChartFrame, GapBars, ReadinessBezel, RangeChart, DrawOnView
    form/                   Field, inputs, currency, select, segmented radio, checkbox, error summary
    layout/                 HeaderBar, MobileMenu, PhaseRail, SiteHeader, SiteFooter, MarginLog, PageStub, SkipLink
    ui/                     Button, TextLink, Icon (+ set), MissionLabel, Status, TitleBlock, DateStamp,
                            Panel, IndexEntry, Disclosure, Opening, Placeholder
  config/                   Everything that is business, legal or editorial policy
    business.ts             Regulatory status and the wording that depends on it
    company.ts              Company facts (placeholders until supplied)
    disclaimers.ts          Canonical disclaimer text and approval state
    jurisdictions.ts        US federal only (MVP); extensible
    retirement-systems.ts   System names (unverified until reviewed); no formulas
    review.ts               Reviewer roles, required reviews, review cadence
    routes.ts               Every page's path, title, description, nav label
    taxonomy.ts             Benefit and resource categories
    banned-phrases.ts       Copy lint rules
  design/                   Tokens, brand geometry, the figure, lockups, outlined wordmark, fonts, contrast maths
  lib/
    content/                Schemas, loader, publication policy, review state
    env/                    Environment schemas and server-only accessor
    security/               Security headers
    seo/                    Metadata helpers
  stores/                   The journey store (lighting position, camera shot); phase 05 drives it
tests/e2e/                  Playwright smoke suite
```

`src/lib/calculator/` holds the planning console's model, readiness rules and session storage (phase 06).

---

## Decisions

### ADR-001 · The whole site is static

The public pages' layout (`src/app/(site)/layout.tsx`) exports
`ensureStatic = "navigation"`. Every public page must prerender completely at
build time. A change that introduces request-time rendering fails the build
instead of quietly slowing the site down. The family portal and staff console
are the one exception, kept in their own route group (ADR-024).

- Content is read with synchronous file reads, which Cache Components treats as
  predictable and includes in the static output.
- Anything that depends on "today" (for example, whether a review is due) is
  computed in the browser from dates rendered into the page (ADR-006).
- The contact form (Phase 07) uses a Server Action. Actions and route handlers
  are not affected by `ensureStatic`.

### ADR-002 · One registry for pages

`src/config/routes.ts` holds every page's path, heading, title, description,
navigation label and indexing rule. Navigation, `<title>`/meta, canonical URLs,
the sitemap and the stubs all read from it. A test makes sure every registered
path has a page file, titles stay sentence case and descriptions stay within
search-friendly lengths.

### ADR-003 · Tokens are code; CSS is generated

`src/design/tokens.ts` is the single source for colour, type, spacing, grid,
radii, shadows and motion. `npm run generate` writes
`src/design/tokens.generated.css` (Tailwind v4 `@theme`) and the favicon. A test
fails if either is stale. Tailwind's default palette, radii, shadows,
breakpoints and type sizes are removed, so off-brand values can't be used by
accident. The same tokens will feed the 3D layer and charts, so CSS and WebGL
can't drift apart.

Every approved text/background pair is tested against WCAG contrast
(`contrastPairs`), and silver-on-command is tested to stay forbidden.

### ADR-004 · Content Security Policy without nonces (supersedes the proposal)

The proposal called for a nonce-based CSP. Next.js can only apply nonces to
pages rendered per request, which would remove static output and CDN caching
from every page (see `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`).

Tested in Chromium on 28 NOV 2026:

| Policy                                    | Result                                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `script-src 'self'` + experimental SRI    | External scripts carry integrity hashes, but Next.js streams 16 inline bootstrap scripts per page. All were blocked and the page did not hydrate. |
| `script-src 'self' 'unsafe-inline'` + SRI | No violations. Client navigation and hydration work.                                                                                              |

**Decision:** keep pages static. Allow inline scripts and keep every other
directive strict. Compensating controls:

- `default-src 'self'`; no third-party scripts at all; `connect-src 'self'`.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`,
  `frame-ancestors 'none'`, `frame-src 'none'`.
- Integrity hashes (SRI) on every external script file.
- No user-generated HTML anywhere. MDX is written only by the team, in the repo.
  React escapes all rendered text. `dangerouslySetInnerHTML` is reserved for
  JSON-LD with safe serialization (Phase 07).
- Plus HSTS (production), `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`,
  `Permissions-Policy` (camera, microphone, location, payment and others off),
  and `Cross-Origin-Opener-Policy`.

Revisit if Next.js adds build-time hashes for inline scripts, or if the site
ever renders user-supplied content. SRI is experimental; if it causes problems
it can be removed from `next.config.ts` with no other change.

### ADR-005 · Content is data that carries where it came from

Benefits, resources and glossary entries are MDX files with front matter
validated by Zod (`src/lib/content/schema.ts`). Every entry carries:
sources (https, with the date someone last checked them), first publication date, next
review date, jurisdiction, applicable retirement systems, service components,
effective dates, status, version and a version history.

**Publication policy** (`publication.ts`): an entry is publishable only when,
for its current version, every required role (benefits, financial, community,
depending on the collection and category) has an approval from a reviewer in
`content/reviewers.yaml` who holds that role. Editing an entry bumps its
version, which invalidates earlier approvals until it is reviewed again. The
registry starts empty, so nothing can be published until real reviewers are
added. That is intended.

**Jurisdictions and retirement systems** are configuration. Adding a
jurisdiction or system is a config change; schemas derive their allowed values
from config. Retirement systems carry names only and `verified: false` until
the benefits reviewer confirms them. No benefit formula exists anywhere in the
codebase.

### ADR-006 · "Due for review" can't freeze on a static site

A static page built in January would still say "current" in July if the
review state were computed at build time. So:

- `getReviewState(entry, today)` is a pure function.
- Pages render the dates. A small client component (Phase 07) computes the
  public notice in the browser, so it appears on the right day without a
  rebuild.
- CI runs the same function. A daily scheduled workflow fails when a review is
  due, overdue or its rules have expired, which notifies the maintainers.

### ADR-007 · Placeholders are visible, and production can't ship them

Missing company facts use `placeholder("NAME")`, never plausible guesses. They
render as visible amber tokens (`data-placeholder`). The launch gate
(`scripts/launch-gate.ts`) runs after every build:

- **Report mode** (local, CI, preview deployments) lists blockers and passes.
- **Strict mode** (Vercel production, or `LAUNCH_GATE=strict`) fails the
  build if anything blocks launch: config placeholders, placeholders in
  rendered pages, missing reviewers, unapproved disclaimers, published content
  using unverified retirement systems, or a missing canonical site URL.

Consequence: **production deployments on Vercel will fail until launch
blockers are resolved.** Use preview deployments to share work in progress.

### ADR-008 · Education-first wording lives in one file

`src/config/business.ts` holds the regulatory status (`education-only`) and all
wording that depends on it: description, independence statements, service
boundary, how the specialist conversation is framed, and required disclosures.
A dormant `registered` profile exists with placeholders. Switching it
on after legal review changes the wording everywhere with no redesign, and the
launch gate blocks it until its placeholders are filled.

### ADR-009 · Environment variables

- Schemas live in `src/lib/env/schema.ts`. `next.config.ts` validates the
  environment when a build starts and fails on malformed values, reporting names
  only, never values.
- Secrets are read only through `src/lib/env/server.ts`, which imports
  `server-only`: importing it from client code fails the build.
- A `NEXT_PUBLIC_*` variable whose name looks like a secret fails validation.
- `.env.example` lists every variable. Real values live in Vercel per
  environment, never in the repo.

### ADR-010 · Search engines stay out until launch

`robots.txt` disallows everything and every page carries
`noindex, nofollow` unless the deployment is production **and**
`NEXT_PUBLIC_ALLOW_INDEXING=true`. Pages with placeholders can't end up in
search results.

### ADR-011 · Self-hosted fonts

Manrope and Space Grotesk (variable, Latin, SIL OFL) are committed in
`src/design/fonts/` and loaded with `next/font/local`. 47 KB in total, no
third-party request, hermetic builds, size-adjusted fallbacks against layout
shift.

### ADR-012 · Copy is linted

`npm run check:copy` scans content and source for the phrases the brief bans,
promises the business can't make (guaranteed returns, risk-free), regulatory
terms that imply advice (fiduciary, wealth management, adviser), and cultural
mistakes (a generic "soldiers", branch slang, "thank you for your service").
Errors fail CI. A line can carry `copy-lint-ignore: <reason>` when a flagged
phrase is legitimate, so the reason is visible in review.

---

### ADR-013 · Brand assets are generated from geometry and the font files

The mark (`brand.ts`), lockup proportions and outlined wordmark
(`outline.ts`, using fontkit on the committed Space Grotesk and Manrope files)
are the only sources. `npm run generate` writes the outlined wordmark module,
all 16 lockup SVGs in `public/brand/` and the adaptive favicon.
`npm run generate:raster` renders the ICO and PNG icons in Chromium and
encodes them as RGBA PNGs (Chromium's own encoder drops alpha for opaque
images, and ICO readers require RGBA). Tests fail if any vector file is stale,
if a pixel-fitted favicon edge lands off a whole pixel, or if gold appears as a
logo colour. Logo SVGs use `overflow="visible"`: bounds are tight to the ink,
and pixel snapping at fractional positions otherwise shaves the final "0".

### ADR-014 · The design system page is a working document

`/system` renders every real component with its rules. It is `noindex`,
excluded from the sitemap, and returns 404 on production deployments
(`VERCEL_ENV=production`), so it is available locally and on previews only. It
is covered by the same end-to-end and axe checks as every other page.

### ADR-015 · Only breakpoints that exist

Tailwind's default `sm` breakpoint is removed (phones are the base layout).
A test fails if any class uses `sm:`, because it would silently do nothing.
Responsive dynamic class names are never built by string interpolation
(Tailwind only generates classes it can read in the source).

### ADR-016 · Interface copy is reviewed like content

Page copy lives in copy decks (`src/copy/*.ts`), separate from components,
with `// brief` marking wording supplied by MISSION 20. Each deck declares the
reviewer roles that must approve it (`src/copy/review.ts`); the launch gate
blocks production until registered reviewers in every role have approved.
Visitor answers in the planning console stay in `sessionStorage` (this tab
only), never in URLs, analytics or requests (`src/lib/console-session.ts`).

### ADR-017 · The room: three tiers, one scene, no React renderer

**Tiers.** `src/3d/tier.ts` gives each device one of three versions of the
same room: **full** (live, up to 2× density, multisampling, 2048 shadow
maps), **lite** (live at 1×, 1024 shadow maps) or **still** (pre-rendered
images). Stills go to reduced motion, Save-Data, viewports under 1024px, no
WebGL 2, a performance-caveat context, any software renderer (SwiftShader,
llvmpipe) and devices with 2 GB or 2 cores or fewer. Cheap signals are read
first, so a device that gets stills never creates a WebGL context. `?tier=`
forces a tier (tests, the stills renderer).

**One scene.** The live canvas and the stills come from the same code
(`src/3d/scene/rig.ts`). `npm run render:stills` renders each still in headless
Chromium through `/render/room` (development and previews only), at 2×
supersampling, then encodes AVIF and WebP with sharp. The outputs are committed
and tested: they exist at every width, stay under budget, and keep the top 10%
of the frame dark enough for the navigation (measured luminance).

**Handoff.** `RoomStage` always renders the still first (the hero's is the LCP
image, about 9 KB). On the live tiers it loads the scene after the page is
idle and the stage is on screen, then fades the canvas in over the still once
the canvas has drawn a complete frame. Both are the same shot: camera
framing is computed as `object-fit: cover` of a reference frame
(`coverFraming`), so the handoff changes fidelity, not the picture. A lost or
failed context reveals the still underneath.

**No React renderer.** React Three Fiber was planned (Phase 01). Measured, its
`<Canvas>` registers the whole three.js namespace, which defeats
tree-shaking: the 3D chunk was 352 KB gzipped. The room is a fixed scene
built in code, so it needs no JSX scene graph; a plain `WebGLRenderer` and
the rig bring it to 145 KB gzipped (119 KB brotli). The area-light lookup
tables (315 KB of numbers in three's JavaScript) are fetched as a 64 KB
half-float binary instead (`public/room/ltc.bin`, `npm run generate:ltc`,
byte-checked against three's tables in tests). Nothing three.js-related loads
on the still tier.

**Rendering.** AgX tone mapping, PCF soft shadows from the one key light,
area lights for the opening and the pendant, procedural textures (plaster,
concrete with saw-cut joints) and occlusion strips where surfaces meet. No
post-processing library: grain and vignette stay in CSS. The canvas renders
on demand only (when the journey changes or it resizes), so an idle room
costs nothing. The camera never tilts; composition uses lens shift.

### ADR-018 · Scroll without a library

The room follows the page's native scroll position (`src/3d/choreography.ts`):
each live stage reads its own pass through the viewport once per animation
frame and writes the journey store, which redraws the canvas on demand. GSAP
was planned; it isn't needed for this, so it isn't installed. Nothing pins,
snaps or takes over the visitor's scroll (scroll-jacking is banned, §11 of the
creative direction). The hero's camera eases 14% of the way into the room as
it scrolls away; the threshold's opening widens from the slit to 4/20 and first
light arrives as the frame reaches the middle of the screen. Stills and
reduced motion keep the one-time CSS opening.

### ADR-019 · The planning console calculates nothing it can't show

The console (`src/lib/calculator/`) is plain arithmetic in today's dollars
with real (after-inflation) returns: compound growth until the planned
retirement age, then a level withdrawal covering the monthly gap. Three return
scenarios run side by side and can be changed. Military retired pay is never
calculated: the visitor enters it from an official estimate (no benefit
formula without a sourced, reviewed specification). Readiness is six simple,
published rules, shown only as words. Every rule is written out on
`/methodology`, which also shows the copy's review status. Answers are
validated with Zod on every read, live only in this tab's `sessionStorage`
(never URLs, analytics or requests) and can be cleared from the console and
the report. The report prints as a light document.

### ADR-020 · Supporting pages say only what has been reviewed

The benefits, planning, investment, resources, about and legal pages carry
general education, questions to ask and links to official sources at their
root addresses (`src/config/official-sources.ts`). Specific rules, amounts,
dates and eligibility conditions live only in content entries with sources
and expert approval; until an entry is approved, a list shows "Entries in
review", never a plausible-looking stand-in. Company facts are visible
placeholders filled from `src/config/company.ts`. The legal documents are
drafts for counsel: the launch gate blocks production until
`src/copy/legal.ts` records counsel's approval.

**Contact.** A server action validates with Zod (server-side, whatever the
browser did), refuses text that looks like a Social Security, ID, card or
account number, uses a honeypot, a minimum fill time and a per-visitor rate
limit keyed by a salted hash (no third-party challenge, so no extra CSP
hosts). It writes one row through Supabase's REST API with the service key on
the server only (`supabase/migrations/0001_contact_requests.sql`: row level
security on, no policies). Without the Supabase variables it says the service
isn't connected and stores nothing; the launch gate requires them in
production. The form keeps what the visitor typed when the server answers.

### ADR-021 · Performance budgets are tests

`tests/e2e/performance.spec.ts` measures the production build on desktop and
phone: JavaScript downloaded by page load (under 190 KB gzipped; the homepage
is about 160 KB), images at load (under 60 KB; the hero poster is about 9 KB),
layout shift (under 0.02; measured 0) and largest contentful paint (under 2.5 s
locally; measured about 0.2 s). The live 3D chunk must stay under 160 KB
gzipped and is the only chunk carrying three.js. The planning console
validates its saved state with `zod/mini` (the full Zod build cost 37 KB
gzipped on the conversion path, and was prefetched from the homepage); server
code keeps full Zod.

### ADR-022 · Supported browsers

The current versions of Chrome, Edge, Firefox and Safari, on desktop and
mobile, back to the baseline Tailwind CSS 4 and Next.js 16 need: Chrome and
Edge 111, Safari 16.4, Firefox 128 (`color-mix()`, cascade layers,
`@property`, `:has()`). Anything the site depends on degrades rather than
breaks: AVIF falls back to WebP; Safari, which has no `requestIdleCallback`,
loads the live room on a short timeout; no WebGL 2 means the stills.
Chromium runs the whole suite locally and in CI; a second CI job runs it on
desktop Firefox and an iPhone (WebKit) profile (`E2E_ALL_BROWSERS=1`).
Live-WebGL tests stay on Chromium.

### ADR-023 · Military Family Assistance, phase F1

A second journey for spouses, parents and families, under `/family`. F1 is
information only: it collects nothing and stays static.

- Copy lives in `src/copy/family.ts`, a deck that needs benefits, legal and
  community approval. Unlike the supporting pages (ADR-020) it states
  procedures, because a family in an emergency needs the steps on the page.
  Every procedural statement cites specific official pages
  (`src/config/family.ts`), each with the date it was last checked. The launch
  gate blocks production when a check is older than six months.
- Branch rules appear only where the current regulation is confirmed (Army,
  AR 600-8-10). Elsewhere the copy sends families to the personnel office.
- A fourth reviewer role, `legal` (a licensed attorney), also gates the legal
  documents deck.
- Navigation: Family Assistance replaced About in the primary nav; About moved
  to the menu's secondary links and the footer. The header action becomes
  "Get family assistance" anywhere under `/family`.
- Checklists keep ticks in `localStorage` (`m20.family.checklists.v1`). There
  is no free text, so nothing a family types is stored anywhere.
- F2 added the request portal (ADR-024). The contact form stays for families
  who'd rather not sign in. Uploads wait for F3.

### ADR-024 · The family portal renders per request, and the database decides access

Phase F2 adds sign-in, requests, consent and a staff console
(`docs/family-portal.md` is the runbook).

- **Two route groups.** `app/(site)` holds every public page and keeps
  `ensureStatic = "navigation"` (ADR-001). `app/(account)` holds `/portal` and
  `/staff`, which read the session cookie and render per request. The root
  layout is only the document; each group draws the header, main landmark and
  footer (`SiteChrome`). The header reads the address, which case pages only
  learn on request, so in `(account)` it waits behind `<Suspense>` with a
  placeholder bar. Public pages render it directly: a header behind a
  boundary hydrates late, and a tap on Menu in that moment was lost.
  `app/(site)/not-found.tsx` exists so a public page's 404 doesn't nest a
  second set of chrome inside the first.
- **No service role key in the portal.** Server Components and Server Actions
  create a Supabase client with the publishable key and the visitor's cookie
  (`src/lib/supabase/server.ts`). Reads go through row level security. Writes
  go through `SECURITY DEFINER` functions that check the caller first. A bug
  in this app can't show one family another family's request, because the
  database refuses. `supabase/tests/family_access.sql` proves it.
- **The browser never talks to Supabase.** Sign-in, reads and writes are
  server-side, so the CSP keeps `connect-src 'self'` (ADR-004), and the
  session cookies are `HttpOnly` (`src/lib/supabase/cookies.ts`): page
  scripts can't read them.
- **Sign-in is an emailed code.** No passwords. The code page and the link
  both work; the link uses `token_hash` so it opens on any device.
  `src/proxy.ts` refreshes the session and sends signed-out visitors to
  sign-in. Pages check again (`requireViewer`, `requireStaff`); the proxy is a
  convenience, not the check.
- **Consent is the database's rule.** A request about a service member's own
  retirement or separation can't move into document work, referral or
  waiting on a decision until the member confirms by email. The app greys
  those statuses out; the database refuses them regardless.
- **Statuses are MISSION 20's own**, listed once in
  `src/config/family-cases.ts` and tested against the migration. Every page
  that shows one says it tracks our review, not a military decision.
- **Email says nothing about the request.** Resend over its HTTP API, plain
  text, reference and link only. Sending never blocks a save: if Resend is
  down the request is still stored and staff can resend.
- **Caching and indexing.** `/portal` and `/staff` send
  `Cache-Control: private, no-store`, `X-Robots-Tag: noindex` and
  `Referrer-Policy: no-referrer`, are disallowed in robots.txt and are absent
  from the sitemap.
- **Retention.** Closed requests are deleted within 72 hours, the period
  MISSION 20 set on 14 DEC 2026. An hourly pg_cron job (migration 0004)
  deletes those closed more than 71 hours ago; the function refuses a period
  under one day. The family sees the deletion time and gets a closing email
  that says so, the one email that names a status. A short record (reference,
  dates, last agreement answer) is kept for 30 days in the private schema,
  out of the website's reach (migration 0006).

### ADR-026 · Family photos are blurred once and served as static files

MISSION 20 supplied photos of military families and holds written permission
from the people in them. Six appear on the family side (creative direction §9,
as amended). The design is in
`docs/superpowers/specs/2026-12-15-family-photography-design.md`.

- **The originals never ship.** They go in `photos-src/`, which git ignores.
  `npm run photos` (`scripts/process-photos.ts`) blurs every name tape, unit
  patch and bystander's face, then crops and writes AVIF and WebP at two or
  three widths to `public/photos/`, with no EXIF or GPS. Blurring happens
  before cropping, through a feathered mask, so each blurred area fades into
  the photo at its edges.
- **Rejected:** a CSS blur over the originals, and Next's image optimizer.
  Both serve the unblurred file to anyone who asks for it, names included.
- **One registry.** `src/config/photos.ts` holds each photo's crop, blur
  areas, widths, alt text and permission record. `FamilyPhoto` reads it and
  renders a `<picture>` with the real width and height, so nothing shifts as
  it loads. Header photos load at once; the homepage photo waits until it's
  scrolled to, which keeps the homepage inside its image budget (ADR-021).
- **Placement.** A photo comes after whatever a page header already holds,
  such as the Red Cross panel or the consent note. On the request page the
  Red Cross panel is the first section, so the photo follows that section
  and loads lazily. Urgent and legal text stays first everywhere.
- **Alt text** describes the scene and never names anyone. A test checks it
  against the names on the uniforms and the words "client" and "customer".
- **Launch gate 3g** blocks production for a photo with no permission record
  or a missing processed file.
- The permission record repeats what MISSION 20 told us. The developer hasn't
  seen the releases themselves.

## Quality gates

| Command            | What it checks                                                                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`    | Types, lint, formatting, unit tests, content, copy                                                                                                                                                |
| `npm run build`    | Production build, then the launch gate (report or strict)                                                                                                                                         |
| `npm run test:e2e` | Every page on desktop and mobile: status, one H1, title, description, canonical, `lang`, security headers, axe WCAG 2.1 AA, no console errors; skip link; 404s; robots; sitemap; the room's tiers |
| Daily workflow     | Review dates (strict)                                                                                                                                                                             |

## Known limitations

- The room is live in the hero and the threshold on capable desktops; everywhere else, and in the debrief, it is a still.
- Benefit, resource and glossary entries need MDX rendering once the first reviewed entry exists; until then, lists show their review state.
- The contact and sign-in rate limits are per server instance; a shared store (for example a Supabase table) would make them global. The database's own limits on requests and messages per person per day are global.
- Uploads are not supported yet (phase F3).
- No real content, reviewers or company details. All of these are supplied by MISSION 20.
