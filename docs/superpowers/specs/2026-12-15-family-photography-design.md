# Family photography: design

Date: 15 DEC 2026. Approved by MISSION 20 ("do what you think is the right
thing") after the proposal in the session of the same date.

## Intent

MISSION 20 wants the site to feel real: actual military families on it, so a
visitor trusts that MISSION 20 understands their life. MISSION 20 supplied 9
photos and says it holds written permission from the people pictured. Names on
uniforms must be blurred. The site's structure, pages, menus, wording and
features stay as they are.

## Goals

- Six permissioned photos on the family side of the site, one per place:

  | Place                               | Photo (supplied file) | What it shows                                      |
  | ----------------------------------- | --------------------- | -------------------------------------------------- |
  | Homepage, family section            | IMG_7030              | A boy running to an airman on the flight line      |
  | Family help hub (`/family`)         | IMG_7042              | A lieutenant with family and a "We ♥ our LT" sign  |
  | Emergency leave                     | IMG_7037              | A soldier and a woman embracing on a field         |
  | Early retirement                    | IMG_7040              | A staff sergeant and his wife                      |
  | Separation and transition           | IMG_7041              | A soldier with his wife and two children           |
  | Asking for help (`/family/request`) | IMG_7038              | A Navy officer with a family member, at an airport |

- Every name tape and unit patch blurred; bystanders cropped out, or their
  faces and name tapes blurred where cropping can't remove them.
- No hidden camera data (EXIF, GPS) in anything served.
- A record in the project that MISSION 20 holds written permission for each
  photo, which the launch gate checks.

## Non-goals

- No photos on the retirement-planning side, the homepage top (the room stays
  the signature), the scam warning page, the document checklists or the portal.
- No new pages, sections, menus or copy changes beyond each photo's alt text.
- No captions naming anyone, and nothing presenting the families as clients or
  endorsers.

## Anti-goals

- An unblurred name or unit patch anywhere a visitor can download it.
- Any image that looks AI-made. IMG_7028 (an officer on a porch) is left out:
  its insignia and badges don't match a real uniform.
- Filters, gradients or effects that make real photos look staged.

## Constraints

- Creative direction §9 banned photos of people until photography was
  commissioned, and named "hugs at the airport". This design amends §9: these
  permissioned photos are allowed on the family side, where reunion is the
  subject. The rest of §9 stands (no AI-generated people, no stock uniforms).
- Performance budgets (ADR-021): the homepage photo is below the fold and
  loads lazily, so the homepage's image budget at load is unchanged.
- Content security policy: images come from the site itself (`img-src 'self'`).
- The supplied files are about 1,180 px wide; MISSION 20's originals may be
  larger and would give sharper results on high-density screens.

## Approaches

1. **Chosen: process once, serve static files.** A script crops, blurs and
   strips metadata, then writes AVIF and WebP at a few widths to
   `public/photos/`, the way the room stills are served (`RoomStill`). The
   unblurred originals stay out of git and off the site.
2. Blur with CSS over the originals: rejected, the originals (names included)
   would still be downloadable.
3. Next's image optimizer: rejected, it serves from the unblurred originals.

## Decided

- Registry `src/config/photos.ts`: id, supplied file name, place, alt text,
  crop, blur regions, output widths, permission record.
- Script `npm run photos` reads originals from a git-ignored `photos-src/`.
- Component `FamilyPhoto`: a `<figure>` with `<picture>` (AVIF, WebP), real
  width and height (no layout shift), alt text from the registry, eager on the
  family page headers, lazy on the homepage. Natural colour, square corners,
  a hairline border.
- Header photos sit under each family page's lead (`PageHeader` children); the
  homepage photo sits in the family section after the emergency line.

## Left to the builder

- Each photo's crop and blur rectangles, checked by looking at the output.
- The exact widths, capped at each crop's own width.
