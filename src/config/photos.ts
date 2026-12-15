/**
 * Photographs of military families on the family side of the site
 * (docs/superpowers/specs/2026-12-15-family-photography-design.md).
 *
 * The originals are supplied by MISSION 20 and never committed: they go in
 * the git-ignored `photos-src/`, and `npm run photos` writes blurred, cropped,
 * metadata-free AVIF and WebP files to `public/photos/`. Every name tape and
 * unit patch is blurred, and so is any bystander a crop can't remove.
 * Coordinates are in the original's pixels; blurring happens before cropping.
 */

export type Rect = { left: number; top: number; width: number; height: number };
/** An area to blur. Ovals suit faces; rectangles suit name tapes and patches. Edges are feathered. */
export type Region = Rect & { shape?: "oval" };

export type PhotoSpec = {
  id: string;
  /** The supplied file's name in photos-src/. */
  source: string;
  /** Where it appears. */
  place: string;
  /** Describes the scene; never a name, never "client". */
  alt: string;
  crop: Rect;
  blur: readonly Region[];
  /** Output widths, ascending, none wider than the crop. */
  widths: readonly number[];
  permission: { holder: string; confirmed: string; scope: string };
};

const permission = {
  holder: "MISSION 20",
  confirmed: "2026-12-15",
  scope:
    "Written permission from the people pictured and the photographer, held by MISSION 20. Stated by MISSION 20; the releases were not seen by the developer.",
} as const;

export const photos = {
  "family-home": {
    id: "family-home",
    source: "IMG_7030.jpeg",
    place: "Homepage, family section",
    alt: "A small boy in a plaid shirt runs across the flight line toward an airman who crouches with his arms open.",
    crop: { left: 120, top: 500, width: 906, height: 600 },
    blur: [
      { left: 760, top: 672, width: 160, height: 60 },
      { left: 712, top: 642, width: 50, height: 44, shape: "oval" },
    ],
    widths: [640, 906],
    permission,
  },
  "family-hub": {
    id: "family-hub",
    source: "IMG_7042.jpeg",
    place: "Family help hub (/family)",
    alt: "A lieutenant in uniform smiles between two family members, one holding a hand-drawn sign that says “We love our LT” with a red heart.",
    crop: { left: 50, top: 60, width: 1045, height: 1104 },
    blur: [
      { left: 375, top: 405, width: 125, height: 52 },
      { left: 915, top: 190, width: 180, height: 300 },
    ],
    widths: [640, 1045],
    permission,
  },
  "emergency-leave": {
    id: "emergency-leave",
    source: "IMG_7037.jpeg",
    place: "Emergency leave (/family/emergency-leave)",
    alt: "A service member in uniform lifts a woman off the ground in a tight embrace beside empty metal bleachers.",
    crop: { left: 60, top: 60, width: 1090, height: 1362 },
    blur: [
      { left: 730, top: 180, width: 140, height: 90 },
      { left: 790, top: 690, width: 160, height: 120 },
    ],
    widths: [640, 1090],
    permission,
  },
  "early-retirement": {
    id: "early-retirement",
    source: "IMG_7040.jpeg",
    place: "Early retirement (/family/early-retirement)",
    alt: "A staff sergeant wearing a backpack grins beside a smiling woman who holds out her arm to take a photo of them both.",
    crop: { left: 0, top: 120, width: 1140, height: 760 },
    blur: [{ left: 660, top: 600, width: 95, height: 95 }],
    widths: [640, 960, 1140],
    permission,
  },
  transition: {
    id: "transition",
    source: "IMG_7041.jpeg",
    place: "Separation and transition (/family/separation-and-transition)",
    alt: "A service member in uniform holds a little girl and a baby boy, with a woman beside them, all smiling.",
    crop: { left: 50, top: 40, width: 1095, height: 730 },
    blur: [
      { left: 312, top: 403, width: 114, height: 39 },
      { left: 95, top: 45, width: 90, height: 110, shape: "oval" },
      { left: 155, top: 65, width: 95, height: 90, shape: "oval" },
      { left: 698, top: 194, width: 54, height: 60, shape: "oval" },
    ],
    widths: [640, 960, 1095],
    permission,
  },
  request: {
    id: "request",
    source: "IMG_7038.jpeg",
    place: "Asking for help (/family/request)",
    alt: "A Navy officer in uniform smiles beside a family member in a bright airport arrivals hall.",
    crop: { left: 150, top: 210, width: 830, height: 470 },
    blur: [
      { left: 375, top: 580, width: 125, height: 55 },
      { left: 227, top: 254, width: 56, height: 68, shape: "oval" },
      { left: 343, top: 348, width: 42, height: 45, shape: "oval" },
    ],
    widths: [640, 830],
    permission,
  },
} as const satisfies Record<string, PhotoSpec>;

export type PhotoId = keyof typeof photos;

export const PHOTOS_DIR = "photos";
export const photoFormats = ["avif", "webp"] as const;
export type PhotoFormat = (typeof photoFormats)[number];

export function photoHeight(id: PhotoId, width: number): number {
  const { crop } = photos[id];
  return Math.round((width * crop.height) / crop.width);
}

export function photoPath(id: PhotoId, width: number, format: PhotoFormat): string {
  return `/${PHOTOS_DIR}/${id}-${width}.${format}`;
}

export function photoSrcSet(id: PhotoId, format: PhotoFormat): string {
  return photos[id].widths.map((w) => `${photoPath(id, w, format)} ${w}w`).join(", ");
}
