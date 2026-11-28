/**
 * Scans content and interface copy for banned phrases
 * (src/config/banned-phrases.ts). Errors fail CI; warnings are for a human
 * to judge.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { lintCopy } from "../src/lib/copy-lint";

const ROOTS = ["content", "src"];
const EXTENSIONS = new Set([".ts", ".tsx", ".md", ".mdx", ".yaml", ".yml", ".json"]);
const EXCLUDE = [
  "src/config/banned-phrases.ts", // the list itself
  "src/lib/copy-lint.ts",
];
const EXCLUDE_PATTERNS = [/\.test\.tsx?$/, /\.generated\./];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const cwd = process.cwd();
const files = ROOTS.flatMap((root) => walk(join(cwd, root)))
  .map((f) => relative(cwd, f))
  .filter((f) => EXTENSIONS.has(extname(f)))
  .filter((f) => !EXCLUDE.includes(f) && !EXCLUDE_PATTERNS.some((p) => p.test(f)));

let errorCount = 0;
let warnCount = 0;
for (const file of files) {
  for (const f of lintCopy(readFileSync(file, "utf8"))) {
    const line = `${file}:${f.line}:${f.column}  "${f.match}"  ${f.reason}`;
    if (f.level === "error") {
      errorCount++;
      console.error(`  error ${line}`);
    } else {
      warnCount++;
      console.warn(`  warn  ${line}`);
    }
  }
}

console.log(`copy: ${files.length} files scanned, ${errorCount} error(s), ${warnCount} warning(s)`);
if (errorCount) process.exit(1);
