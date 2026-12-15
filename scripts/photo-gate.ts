/**
 * Launch gate check for the family photos (section 3g): every photo needs a
 * permission record and every processed file the site asks for.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PHOTOS_DIR, photoFormats, type PhotoSpec } from "../src/config/photos";

function hasPermission({ holder, confirmed, scope }: PhotoSpec["permission"]): boolean {
  return (
    holder.trim() !== "" &&
    scope.trim() !== "" &&
    /^\d{4}-\d{2}-\d{2}$/.test(confirmed) &&
    !Number.isNaN(Date.parse(confirmed))
  );
}

export function photoGateProblems(registry: Readonly<Record<string, PhotoSpec>>, publicDir: string): string[] {
  const problems: string[] = [];
  for (const [id, spec] of Object.entries(registry)) {
    if (!hasPermission(spec.permission)) problems.push(`photo ${id}: no permission record (src/config/photos.ts)`);
    for (const width of spec.widths) {
      for (const format of photoFormats) {
        const file = `${PHOTOS_DIR}/${id}-${width}.${format}`;
        if (!existsSync(join(publicDir, file)))
          problems.push(`photo ${id}: public/${file} is missing (npm run photos)`);
      }
    }
  }
  return problems;
}
