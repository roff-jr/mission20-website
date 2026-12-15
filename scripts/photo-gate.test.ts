import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { photos, type PhotoSpec } from "../src/config/photos";
import { photoGateProblems } from "./photo-gate";

const spec: PhotoSpec = { ...photos["family-home"], id: "test-photo", widths: [640, 906] };
const allFiles = ["test-photo-640.avif", "test-photo-640.webp", "test-photo-906.avif", "test-photo-906.webp"];

function publicDirWith(files: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), "photo-gate-"));
  mkdirSync(join(dir, "photos"));
  for (const f of files) writeFileSync(join(dir, "photos", f), "x");
  return dir;
}

describe("photo launch gate", () => {
  it("passes a photo that has a permission record and every output file", () => {
    expect(photoGateProblems({ "test-photo": spec }, publicDirWith(allFiles))).toEqual([]);
  });

  it("names each missing output file", () => {
    const dir = publicDirWith(["test-photo-640.avif", "test-photo-640.webp"]);
    expect(photoGateProblems({ "test-photo": spec }, dir)).toEqual([
      "photo test-photo: public/photos/test-photo-906.avif is missing (npm run photos)",
      "photo test-photo: public/photos/test-photo-906.webp is missing (npm run photos)",
    ]);
  });

  it("blocks a photo whose permission record is empty", () => {
    const unpermitted = { ...spec, permission: { holder: "", confirmed: "", scope: "" } };
    expect(photoGateProblems({ "test-photo": unpermitted }, publicDirWith(allFiles))).toEqual([
      "photo test-photo: no permission record (src/config/photos.ts)",
    ]);
  });

  it("blocks a photo whose permission date isn't a date", () => {
    const undated = { ...spec, permission: { ...spec.permission, confirmed: "[DATE]" } };
    expect(photoGateProblems({ "test-photo": undated }, publicDirWith(allFiles))).toEqual([
      "photo test-photo: no permission record (src/config/photos.ts)",
    ]);
  });

  it("finds nothing wrong with the site's own photos", () => {
    expect(photoGateProblems(photos, join(process.cwd(), "public"))).toEqual([]);
  });
});
