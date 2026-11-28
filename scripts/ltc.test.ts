import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ltcBinary } from "./ltc";

describe("area light tables", () => {
  it("public/room/ltc.bin matches three.js's own tables (run npm run generate:ltc after upgrading three)", () => {
    const committed = readFileSync(join(process.cwd(), "public", "room", "ltc.bin"));
    expect(committed.length).toBe(2 * 64 * 64 * 4 * 2);
    expect(committed.equals(ltcBinary())).toBe(true);
  });
});
