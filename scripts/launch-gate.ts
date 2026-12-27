/**
 * Launch gate. Runs after `next build`.
 *
 * - report mode (default, previews, local): prints what still blocks launch.
 * - strict mode (VERCEL_ENV=production, or LAUNCH_GATE=strict): any blocker
 *   fails the build, so a production deployment cannot ship placeholders,
 *   unreviewed wording or unverified benefit systems.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { business } from "../src/config/business";
import { company } from "../src/config/company";
import { copyDecks } from "../src/copy";
import { counsel } from "../src/copy/legal";
import { collections, loadCollection, loadReviewers, type CollectionName } from "../src/lib/content/load";
import { unverifiedSystems } from "../src/lib/content/publication";
import { collectPlaceholders, PLACEHOLDER_TEXT_PATTERN } from "../src/lib/placeholder";

const strict = process.env.VERCEL_ENV === "production" || process.env.LAUNCH_GATE === "strict";
const blockers: string[] = [];
const notes: string[] = [];

// 1. Company and business facts still to be supplied.
const missingFacts = collectPlaceholders({ company, business });
for (const { path, name } of missingFacts) {
  blockers.push(`config ${path}: [${name}]`);
}

// 2. Reviewers: at least one registered reviewer for each role the site's wording needs.
const { reviewers, errors: reviewerErrors } = loadReviewers();
for (const e of reviewerErrors) blockers.push(`content/${e.file}: ${e.issues.join("; ")}`);
for (const role of new Set(copyDecks.flatMap((d) => d.requiredRoles))) {
  if (!reviewers.some((r) => r.roles.includes(role))) blockers.push(`reviewers: no registered ${role} reviewer`);
}

// 3. Interface copy decks approved by every required role.
for (const deck of copyDecks) {
  for (const role of deck.requiredRoles) {
    const ok = deck.approvals.some(
      (a) => a.role === role && reviewers.find((r) => r.id === a.reviewer)?.roles.includes(role),
    );
    if (!ok) blockers.push(`copy deck "${deck.deck}": not approved by a registered ${role} reviewer`);
  }
}

// 3b. Legal documents approved by qualified counsel.
if (!counsel.approvedBy) blockers.push("legal documents: not approved by counsel (src/copy/legal.ts)");

// 4. Published content must not rely on unverified retirement systems.
for (const name of Object.keys(collections) as CollectionName[]) {
  for (const { file, data } of loadCollection(name).entries) {
    if (data.status !== "published") continue;
    const unverified = unverifiedSystems(data);
    if (unverified.length) blockers.push(`${file}: unverified retirement systems ${unverified.join(", ")}`);
  }
}

// 5. Rendered pages must not show placeholders.
// Next.js writes prerendered pages under .next (.next/server/app) locally. On
// Vercel its build adapter may keep them elsewhere until the platform
// collects them (/vercel/output, written after this script). Look everywhere
// they could be, and never pass silently when there is nothing to scan.
function walkSkipping(dir: string, skip: readonly string[]): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (skip.includes(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walkSkipping(path, skip) : [path];
  });
}
const outputDirs = [join(process.cwd(), ".next"), join(process.cwd(), ".vercel/output"), "/vercel/output"].filter((d) =>
  existsSync(d),
);
const pages = outputDirs
  .flatMap((d) => walkSkipping(d, ["cache", "dev", "node_modules"]))
  .filter((f) => f.endsWith(".html"))
  // Internal pages: production builds serve a 404 for them.
  .filter((f) => !/\/(system|render\/room)(\.prerender-fallback)?\.html$/.test(f));
if (pages.length) {
  // placeholder name -> pages that show it
  const shownOn = new Map<string, string[]>();
  for (const page of pages) {
    const html = readFileSync(page, "utf8");
    const visible = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    const found = new Set<string>();
    for (const m of html.matchAll(/data-placeholder="([^"]+)"/g)) found.add(m[1]);
    for (const m of visible.matchAll(PLACEHOLDER_TEXT_PATTERN)) found.add(m[0].slice(1, -1));
    // One name per page, however many copies the build keeps of it.
    const name = page
      .replace(`${process.cwd()}/`, "")
      .replace(/^\.next\/server\/route-cache\/[^/]+\/[^/]+\/\$\//, "")
      .replace(
        /^(\.next\/server\/(app|pages)|\.next\/output\/(static|functions)|\.?\/?vercel\/output\/(static|functions))\//,
        "",
      )
      .replace(/\.prerender-fallback\.html$/, ".html");
    for (const p of found) {
      const list = shownOn.get(p) ?? [];
      if (!list.includes(name)) shownOn.set(p, [...list, name]);
    }
  }
  for (const [name, onPages] of [...shownOn].sort()) {
    // Already on the list above. Supplying the fact fills every page that shows it.
    if (missingFacts.some((f) => f.name === name)) continue;
    const where = onPages.length > 3 ? `${onPages.length} pages` : onPages.join(", ");
    blockers.push(`rendered [${name}] on ${where}`);
  }
  notes.push(
    `${pages.length} prerendered pages scanned (${outputDirs.map((d) => relative(process.cwd(), d)).join(", ")})`,
  );
} else {
  // Say what is there, so the location can be added if a build layout changes:
  // file types by folder (two levels deep), across the project outside node_modules.
  const kinds = new Map<string, number>();
  for (const f of walkSkipping(process.cwd(), ["node_modules", ".git", "cache"])) {
    const rel = relative(process.cwd(), f);
    const dir = rel.split("/").slice(0, 2).join("/");
    const ext = f.includes(".") ? f.slice(f.lastIndexOf(".")) : "(none)";
    if ([".html", ".rsc", ".meta", ".body", ".prerender"].includes(ext))
      kinds.set(`${dir} ${ext}`, (kinds.get(`${dir} ${ext}`) ?? 0) + 1);
  }
  const seen = [...kinds].map(([k, n]) => `${k} ${n}`).join(", ") || "no page-like files anywhere";
  blockers.push(`rendered pages: no prerendered HTML found to scan for placeholders (found ${seen})`);
}

// 6. Production configuration.
if (!process.env.NEXT_PUBLIC_SITE_URL) blockers.push("env: NEXT_PUBLIC_SITE_URL is not set (canonical URLs)");
if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true")
  notes.push("indexing is off (NEXT_PUBLIC_ALLOW_INDEXING != true)");

// 7. The applicant portal. Without these it opens but can't take accounts,
// documents or email, and it says so to visitors instead of pretending.
const portalSettings: ReadonlyArray<[names: string[], without: string]> = [
  [["SUPABASE_URL"], "no accounts, applications or messages"],
  [["SUPABASE_PUBLISHABLE_KEY"], "no accounts, applications or messages"],
  [["SUPABASE_SERVICE_ROLE_KEY"], "no documents and no account emails"],
  [["RESEND_API_KEY"], "no emails"],
  [["PORTAL_EMAIL_FROM"], "no emails"],
  [["PORTAL_NOTIFY_TO", "FAMILY_NOTIFY_TO"], "the team isn't emailed about new applications and messages"],
  [["RATE_LIMIT_SALT"], "no protection against repeated sign-in attempts"],
  [["CRON_SECRET"], "leftover files aren't cleaned up"],
];
for (const [names, without] of portalSettings) {
  if (!names.some((n) => process.env[n])) blockers.push(`env: ${names.join(" or ")} is not set (${without})`);
}
if (process.env.RESEND_API_URL && process.env.VERCEL_ENV)
  blockers.push("env: RESEND_API_URL is for tests on one machine; remove it");

// Report
const mode = strict ? "strict" : "report";
console.log(`launch gate (${mode}): ${blockers.length} blocker(s)`);
for (const n of notes) console.log(`  note    ${n}`);
for (const b of blockers) console.log(`  blocker ${b}`);

if (strict && blockers.length) {
  console.error("launch gate: production build blocked. Resolve the blockers above.");
  process.exit(1);
}
