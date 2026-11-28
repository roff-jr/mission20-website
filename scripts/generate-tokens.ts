/** Writes src/design/tokens.generated.css from src/design/tokens.ts. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderTokensCss } from "../src/design/render-tokens";

const target = join(process.cwd(), "src/design/tokens.generated.css");
writeFileSync(target, renderTokensCss());
console.log(`tokens: wrote ${target}`);
