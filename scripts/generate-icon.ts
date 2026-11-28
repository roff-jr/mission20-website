/** Writes src/app/icon.svg (the favicon) from the mark geometry. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { faviconSvg } from "../src/design/favicon";

writeFileSync(join(process.cwd(), "src/app/icon.svg"), faviconSvg());
console.log("icon: wrote src/app/icon.svg");
