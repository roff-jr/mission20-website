/**
 * Photographs of military homecomings on the homepage
 * (src/app/page.tsx).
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
  /** AVIF quality, 55 unless set. */
  avifQuality?: number;
  permission: { holder: string; confirmed: string; scope: string };
};

const permission = {
  holder: "MISSION 20",
  confirmed: "2026-12-15",
  scope:
    "Written permission from the people pictured and the photographer, held by MISSION 20. Stated by MISSION 20; the releases were not seen by the developer.",
} as const;
export const photos = {
  hero: {
    id: "hero",
    source: "IMG_7039.jpg",
    place: "Homepage hero",
    alt: "A line of U.S. service members in uniform walks across an airfield from a plane at dusk.",
    crop: { left: 0, top: 0, width: 1179, height: 1149 },
    blur: [
      { left: 1028, top: 356, width: 56, height: 30 },
      { left: 846, top: 436, width: 48, height: 28 },
    ],
    widths: [640, 900],
    avifQuality: 46,
    permission,
  },
  about: {
    id: "about",
    source: "IMG_7041.jpeg",
    place: "Homepage, About MISSION 20",
    alt: "A service member in uniform holds a little girl and a baby boy, with a woman beside them, all smiling.",
    crop: { left: 0, top: 0, width: 1179, height: 1158 },
    blur: [
      { left: 312, top: 403, width: 114, height: 39 },
      { left: 95, top: 45, width: 90, height: 110, shape: "oval" },
      { left: 155, top: 65, width: 95, height: 90, shape: "oval" },
      { left: 698, top: 194, width: 54, height: 60, shape: "oval" },
      { left: 225, top: 130, width: 70, height: 75, shape: "oval" },
    ],
    widths: [640, 1000],
    permission,
  },
  "reunion-hug": {
    id: "reunion-hug",
    source: "IMG_7032.jpg",
    place: "Homepage homecomings, first card",
    alt: "A service member in uniform hugs a woman in a pale blue dress in a crowded hall.",
    crop: { left: 150, top: 0, width: 1029, height: 1364 },
    blur: [
      { left: 955, top: 262, width: 130, height: 170, shape: "oval" },
      { left: 898, top: 505, width: 100, height: 45 },
      { left: 203, top: 398, width: 80, height: 85, shape: "oval" },
      { left: 678, top: 332, width: 80, height: 90, shape: "oval" },
      { left: 828, top: 383, width: 100, height: 45, shape: "oval" },
      { left: 645, top: 672, width: 135, height: 135 },
      { left: 150, top: 935, width: 70, height: 105 },
      { left: 1088, top: 312, width: 91, height: 95, shape: "oval" },
    ],
    widths: [640, 1000],
    permission,
  },
  "reunion-field": {
    id: "reunion-field",
    source: "IMG_7037.jpeg",
    place: "Homepage homecomings, second card",
    alt: "A service member in uniform lifts a woman off the ground in a tight embrace beside empty metal bleachers.",
    crop: { left: 60, top: 60, width: 1090, height: 1362 },
    blur: [
      { left: 730, top: 180, width: 140, height: 90 },
      { left: 790, top: 690, width: 160, height: 120 },
    ],
    widths: [640, 1000],
    permission,
  },
  "reunion-signs": {
    id: "reunion-signs",
    source: "IMG_7043.jpg",
    place: "Homepage homecomings, third card",
    alt: "Children and their families hold handmade welcome-home signs on an airfield.",
    crop: { left: 0, top: 0, width: 1179, height: 1153 },
    blur: [
      { left: 486, top: 470, width: 68, height: 96 },
      { left: 578, top: 636, width: 80, height: 54 },
      { left: 836, top: 612, width: 52, height: 40 },
      { left: 836, top: 698, width: 52, height: 34 },
      { left: 948, top: 718, width: 60, height: 50 },
      { left: 1003, top: 792, width: 30, height: 22 },
      { left: 12, top: 298, width: 80, height: 85, shape: "oval" },
      { left: 100, top: 440, width: 50, height: 45, shape: "oval" },
    ],
    widths: [640, 1000],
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
