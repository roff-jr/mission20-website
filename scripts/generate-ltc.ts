/**
 * Writes the area-light lookup tables (LTC) as half floats:
 *   public/room/ltc.bin (2 × 64 × 64 × RGBA × 2 bytes = 64 KB)
 * from three.js's own tables, so the live scene doesn't carry 315 KB of
 * numbers in its JavaScript (src/3d/scene/area-lights.ts). Run after
 * upgrading three: `npm run generate:ltc`. Output is committed.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ltcBinary } from "./ltc";

const out = join(process.cwd(), "public", "room", "ltc.bin");
mkdirSync(join(process.cwd(), "public", "room"), { recursive: true });
writeFileSync(out, ltcBinary());
console.log(`wrote ${out}`);
