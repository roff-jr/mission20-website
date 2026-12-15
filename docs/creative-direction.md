# MISSION 20 — Creative Direction

Version 1.1, Phase 02, 28 NOV 2026
Status: approved direction, working document. The living reference is the
design system page at `/system` (development and preview deployments).

This is the reference for every design, copy, motion and 3D decision. When a
decision isn't covered here, choose the option that is more credible, more
restrained and more useful, in that order.

---

## 1. What "First Light" means

First Light is not a sunrise. It is the moment things become clear enough to
act on. In the field, the hour before first light is when people get ready, not
when they wait. For MISSION 20 it stands for four things: **clarity,
preparation, transition, and the start of the next mission.**

The visual consequence is one idea: **light is information.** Light appears
where something has become clear — a benefit understood, a stage selected, a
number entered, a decision made. It is never scenery and never decoration.

### Light rules

1. **We never show the sun.** Light is shown by what it touches, never by its
   source. No sun discs, sunrise skies, golden-hour stock photography, lens
   flares or god rays.
2. **Light has one direction: from the upper right.** UI gradients, edge
   highlights, shadows and the 3D key light all obey it. Shadows fall down and
   to the left.
3. **Light increases with clarity, gradually.** The site starts low-lit and ends
   evenly lit. The change is spread across the whole journey. There is no
   dramatic dawn finale.
4. **Gold is light that has landed.** A gold element means _this is clear_,
   _this is yours_, or _this is your next action_. Gold never means "premium".
   Budget: about 5% of any screen, at most.
5. **The brightest moment is abstract.** Beyond the far wall there is an open
   field of soft light and atmosphere with a single hairline horizon. It is
   distance, not a landscape.

---

## 2. One gesture: the opening

The logo, the vault and the room are the same idea at three scales. **A narrow
opening widens to reveal what is behind it.**

| Scale        | Where         | Closed state                     | Open state                                      |
| ------------ | ------------- | -------------------------------- | ----------------------------------------------- |
| Mark         | The logo      | Two pillars, one gap             | The gap is lit (final scene, report cover only) |
| Object       | Vault drawers | A drawer is a hairline seam      | The seam widens into the drawer's contents      |
| Architecture | The far wall  | A full-height slit of pale light | The slit widens into the opening                |
| Interface    | Reveals       | A 1px line                       | Content opens from the line                     |

The motion language has one verb: **open.** Content the visitor asked for or
reached opens from a hairline (a clip-path widening from a 1px line). It does
not fade up from nothing, slide in, pop, bounce or fly.

### Keeping the gesture from becoming a gimmick

- Use it only for meaningful reveals: a drawer, a selected timeline stage, the
  menu, the generated report, a section's one entrance. Never for every
  paragraph or every card.
- The full-frame version happens **once** on the whole site: the Retire
  threshold. Everywhere else it is small and quick (240ms for interface, 480ms
  for a section entrance).
- The proportion is fixed. The gap is always 4 units of a 20-unit whole
  (see §4).
- Under reduced motion, an opening becomes an instant change or a short
  crossfade. Nothing is lost.

---

## 3. One line

A single hairline runs through the site, and the visitor follows it from
service to legacy:

1. the plan line drawn on the table (Briefing)
2. the timeline rail and its six stations
3. the horizon beyond the far wall (Life After Service)
4. the line that continues past the right edge of the page (Legacy)

It is always 1px (hairline) or 1.5px (icon stroke). It is platinum at rest and
gold where it is active. It is the only decorative element the site needs.

---

## 4. The module

The mark is the geometric source for the system.

- **Grid:** 20 × 20 units.
- **Mark:** two pillars, each 8 units wide, separated by a 4-unit gap
  (8 | 4 | 8). The top of each pillar is cut at 45° from its outer top corner
  down to the gap, 8 units deep. The peaks sit at the outer edges and the
  valley at 40% of the height, so the V of an M appears in negative space.
  The gap runs on to the baseline.
  _(Phase 01 review: a shallower 6-unit cut read as a "Y" at large sizes and
  was replaced.)_
- **Gap ratio:** 4 / 20 = 0.2. It is used for:
  - the space between MISSION and 20 in the wordmark (equal to the mark's gap
    at that size)
  - the far-wall slit (its width is 0.2 of its bay before it opens)
  - clear space around the mark (2 × gap width)
- **The 45° chamfer** appears in three places only: the mark, the vault index
  tabs and the icon angles. Nowhere else. A chamfered button is a sci-fi game
  tell.
- **The layout grid** has 20 columns at desktop widths. It divides into halves,
  quarters, fifths and tenths.

The geometry lives in `src/design/brand.ts`. Everything that uses the gap reads
it from there.

---

## 5. The room

There is one room and one view beyond it. It has four lighting states, not five
separate scenes.

| State              | Where                                | Description                                                                                                    |
| ------------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Before first light | Hero, Briefing, Vault                | Night. A low pendant over the table, cool ambient light through the slit, the table display dim.               |
| Working light      | Readiness → Investment               | Neutral and even. The scene is dimmed behind the interface. The visitor is working.                            |
| First light        | Retire threshold, Life After Service | The slit opens. Light comes across the table from the upper right. Beyond: soft light, haze, one horizon line. |
| Daylight debrief   | Final CTA                            | The same room, evenly lit. The plan on the table reads complete.                                               |

**What the room contains:**

- a long planning table with a matte display set into it
- a low linear pendant over the table
- a flat-file map cabinet with six wide drawers
- the far wall with its slit

**What it never contains:** wall screens, holograms, glowing HUDs, flags,
insignia, weapons or equipment.

### The figure

- Architectural scale. A human presence in a larger space, the way people
  appear in architects' renderings.
- Correct proportions. A utility-uniform outline. No face detail, insignia,
  headgear, weapon or tactical kit. Neutral branch and gender. Desaturated.
- One quiet, standing pose that suggests reflection. No salutes, no dramatic
  stances. Never animated walking.
- It never takes up more than about a sixth of the frame height. It is a
  measure of scale, not a character.
- It appears at the far end of the table (hero), and at the threshold of the
  opening (Life After Service). It is never the focal point.
- The scene must still work with the figure turned off.

---

## 6. Military influence: structure, not costume

The military influence comes only from things planners actually use. These
eight elements are the whole kit. Nothing else "tactical" is added.

1. **The gap**: the stencil-letter bridge and doorway (logo, far wall, threshold).
2. **Margin log**: section labels and metadata hanging in the left columns.
3. **Status words**: PENDING · IN REVIEW · READY · COMPLETE (and AHEAD in the
   debrief).
4. **Military-style dates**: 28 NOV 2026, everywhere a date appears.
5. **Phase lines**: the homepage progress rail.
6. **Hatching**: shortfalls in charts and the report.
7. **Contour lines**: on the table in the financial-strategy stage only, at 6%
   opacity or less.
8. **Map-cabinet drawers**: the benefits vault.

### Language and culture

- Say **"service members"** or **"you"**. Never "soldiers" as a generic term:
  sailors, airmen, Marines, Guardians and Coast Guardsmen are not soldiers.
- No branch slang ("Hooah", "Oorah"). The site belongs to no branch.
- **No memorial symbolism, even by accident.** No empty chair or empty place
  setting (the Missing Man Table), folded flag, boots-rifle-helmet, or dog tags.
  These mean loss, not retirement.
- No boilerplate gratitude ("Thank you for your service"). Show respect through
  precision and plain dealing.
- No official emblems, seals or government-style layouts. Branch emblems are
  protected marks, and borrowing their look implies an affiliation we don't
  have.

---

## 7. Voice

Write like an experienced planner talking to a peer: direct, specific, calm.

- Short sentences. Plain words. One idea per sentence.
- Say what something is, why it matters and what to do next.
- Acknowledge that situations differ. Never pretend everyone's path is the same.
  Twenty years is a milestone, not a guarantee.
- Confidence comes from precision, not volume. No exclamation marks.
- Headlines in sentence case. Uppercase only for labels, status words,
  navigation metadata, CTAs and the two statement moments.

**Example:**

> Twenty years is a milestone, not a guarantee. Eligibility depends on your
> component, your service history and the retirement system you serve under.
> Confirm yours before you plan around it.

Banned phrases are enforced by `npm run check:copy` (see
`src/config/banned-phrases.ts`). Copy that fails is rewritten. Disabling the
check is not an option.

---

## 8. Financial language (education-first)

MISSION 20 is an independent education and planning-support platform. It is
not a registered investment adviser, and the copy must never suggest it is.

- **Educational, not individualized.** "Here is how this works and what to ask"
  — never "here is what you should do with your money".
- **Conditional language for anything forward-looking:** _may_, _can_,
  _would, under these assumptions_. Never _will_, _guaranteed_, _safe_,
  _risk-free_, or "you'll have".
- **Ranges, not single numbers.** Today's dollars. Assumptions next to every
  projection.
- **No securities, products, funds or return promises.**
- **"Speak with a retirement specialist"** is always framed as education and
  planning support, for example: _"An educational planning conversation. We
  don't provide individualized investment, tax or legal advice."_ We don't use
  "fiduciary", "advisor/adviser", "wealth management" or "financial advice" to
  describe our services.
- All of this wording comes from `src/config/business.ts`. If the regulatory
  status changes, the wording changes there, not in components.

---

## 9. Photography and imagery

- Until documentary photography is commissioned, the site uses no photographs
  of people outside the family pages. The room, the horizon and typography
  carry the story.
- **Family pages (amended 15 DEC 2026, ADR-026):** six real photos supplied by
  MISSION 20, which holds written permission from the people in them. Those
  pages are about families getting back together, so a hug at the airport
  belongs there even though the list below bans it elsewhere. Name tapes,
  unit patches and bystanders' faces are blurred, colour stays natural, and
  no caption names anyone or presents a family as a client.
- **When commissioned:** real service members, veterans and families. Natural,
  low-angle early-morning or late-afternoon light, consistent with Rule 2.
  Unposed. No handshakes, salutes, flags, hugs at the airport, laptops with
  charts, yachts or golf.
- No AI-generated people. No stock photography of uniforms.

---

## 10. Review tests

Every screen is reviewed against the brief's 16 questions, plus these four
tests. A "no" means a revision before moving on.

1. **Real-room test.** Could this object, light or surface exist in a real
   planning room in 2026?
2. **Source test.** Could we show where this claim comes from, who reviewed it,
   and when?
3. **Remove-the-logo test.** Without the logo, is it still recognizably
   MISSION 20? (Look for the line, the opening, the margin log, the status
   words, the dates.)
4. **Template test.** Could this section be dropped into another company's site
   unchanged? If yes, it isn't ours yet.

---

## 11. Banned visual patterns

- three-across icon card grids; image-top cards; cards that lift on hover
- logo bars, testimonial carousels, star ratings, "as seen in", counters
- gradient text, gradient blobs, glows behind headlines, neon
- more than one glass surface on screen
- 12–24px rounded corners (our radii are 0 and 2px)
- typewriter text, word-by-word reveals, scroll-jacking, parallax on text
- HUD brackets, crosshairs, scanlines, glitch effects, radar sweeps, rotating
  globes, particle fields
- stock icon sets used as-is
- tickers, candlesticks, up-arrows, dollar icons, piggy banks
- camouflage, insignia, flags, weapons, memorial symbolism
- an uppercase eyebrow above every heading; `A · B · C` metadata strings;
  "WORD — fragment" labels; arrows appended to buttons and links

---

## 12. Phase 02 decisions

Made while building the design system, after reviewing the Phase 01 kit
against the common tells of generated design. The brief's own words were kept
exactly (obsidian, uppercase for mission labels and system states, sentence-case
headlines); where the brief left a choice, it was spent on something specific to
MISSION 20.

| Decision                                        | Instead of                      | Why                                                                              |
| ----------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------- |
| Buttons and links in sentence case, no arrows   | Tracked uppercase CTAs with "→" | Uppercase stays rare and meaningful; arrows on every action are a template habit |
| Metadata in a **title block** (labelled cells)  | Values joined with middle dots  | A real planning-document convention; easier to scan                              |
| Mission labels only on the journey sequence     | An eyebrow above every heading  | Numbering and labels only where the content is a sequence                        |
| Hairlines for structure and _the one line_ only | Rules between every row         | Avoids the broadsheet look; spacing does the separating                          |
| Gold bullets removed from lists                 | Gold as decoration              | Gold is light that has landed (rule 4)                                           |
| No reveal-on-scroll for ordinary content        | Fade-up on every section        | One opening per journey section at most; charts draw once                        |
| Full navigation from 1200px, menu sheet below   | Squeezing six links into 1024px | Keeps the brief's labels whole and legible                                       |

### Logo system

| Lockup                                               | Use                                                          | Minimum    |
| ---------------------------------------------------- | ------------------------------------------------------------ | ---------- |
| Primary (mark + wordmark)                            | Navigation, footer, documents, the report                    | 120px wide |
| Horizontal (+ hairline + "Plan Beyond the Uniform.") | Letterhead, report header, email                             | 240px wide |
| Stacked (mark over wordmark)                         | Social covers, title pages, the footer                       | 72px wide  |
| Symbol                                               | Favicon, app icon, avatars, watermarks; anything under 120px | 16px       |

- Proportions: mark height 1.75 × the wordmark's cap height; one pillar width
  between mark and wordmark; stacked lockup separated by one cap height. The
  space between MISSION and 20 equals the mark's gap at lockup size.
- Wordmark: Space Grotesk 500, +0.08em, outlined into vector paths from the
  font file, so the logo never depends on a font loading.
- Colourways: platinum on dark, obsidian on light, black, white. One colour
  each. Never gold, never a gradient, never outlined, never with effects.
- Favicon: pixel-fitted (16px: 5 | 2 | 5, 32px: 11 | 6 | 11) so vertical
  edges land on whole pixels; the SVG favicon follows the browser's light or
  dark theme.
- Files: `public/brand/` (generated; see `npm run generate` and
  `npm run generate:raster`).

### Rules carried into Phase 04 (3D)

- The top band of every scene frame stays dark (ceiling in shadow). The
  transparent navigation bar sits over it and must stay legible.
- The scene's composition follows the room drawings on `/system` §13: text on
  columns 1–9, panel on 14–19, the figure small between them, light from the
  upper right.

---

## 13. Phase 04 decisions: the room as built

The scene follows §5 and the Phase 02 rules above. Where building it forced a
choice, the choice went to the real-room test (§10).

| Decision                                                                       | Instead of                             | Why                                                                                                         |
| ------------------------------------------------------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| The opening widens to the mark's proportion exactly: wall 8, opening 4, wall 8 | The drawings' wider "daylight" opening | The far wall becomes the logo at architectural scale without drawing it (§2: the proportion is fixed)       |
| The table stands off the room's axis, to the left                              | A centred, symmetrical corridor        | Light from the upper right then crosses the table (§5), and the pendant never hangs in front of the opening |
| A level camera with lens shift for every shot                                  | Tilting the camera to compose          | Verticals stay vertical, as in architectural photography; it reads as a photograph of a room, not a game    |
| The figure stands against the edge of the slit at night                        | Lit from the front                     | It reads as a silhouette at the brief's scale; lit flat, it read as a cut-out                               |
| No figure in daylight: it has gone through the opening                         | The figure at the threshold again      | The debrief is the same room from the same place; the change is the light and the empty doorway             |
| Standing-height table on steel trestles, no chairs                             | Slab legs; chairs                      | Slab legs read as a block; any chair risks the empty-place-setting reading (§6)                             |
| Polished concrete with saw-cut joints; mineral plaster                         | Untextured surfaces                    | Flat CG surfaces are the clearest tell of a generated scene; the floor's reflections carry the light        |
| The beyond is haze, ground receding into it, one hairline horizon              | A sky, a landscape, a sun              | Distance, not a place (§1, rule 5); nothing in it can be mistaken for a sunrise                             |
| Gold appears only on the display (the plan) and as light                       | Gold objects or fittings               | Gold is light that has landed (§1, rule 4)                                                                  |

**Composition, checked by tests** (`src/3d/scene-data.test.ts`, `src/3d/stills.test.ts`):
in the hero the opening falls between the text and the panel (52–64% of the
width) with the figure just left of it; the figure is at most about a sixth of
the frame height (≤ 17.5%) in every shot that shows it; the top 10% of every
still stays near obsidian so the navigation over it is legible.

**Four states** (`src/3d/lighting.ts`): before first light (the pendant, a cool
slit, the plan dark); working light (neutral, the plan drawn, contour lines at
6%); first light (the opening at 4/20, warm light from the upper right across
the table and floor, the figure in the opening); daylight (even, the plan
complete, the doorway empty). Positions between states blend; the figure never
moves between places, it steps out of one before it appears in the other.
