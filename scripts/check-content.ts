/**
 * Validates every content file and the reviewer registry.
 *
 * Errors (exit 1): schema violations; entries marked published that fail the
 * publication policy.
 * Warnings: reviews due soon, due or overdue; rules past their effective date;
 * published entries tagged with unverified retirement systems.
 *
 * CONTENT_CHECK_DATE=YYYY-MM-DD overrides "today" (used by tests and to
 * preview upcoming review deadlines).
 *
 * CONTENT_STRICT_REVIEWS=true turns due, overdue and expired entries into
 * errors. The daily scheduled workflow sets it, so a lapsed review fails a
 * run and notifies the maintainers instead of sitting in a log.
 */
import { collections, loadCollection, loadReviewers, type CollectionName } from "../src/lib/content/load";
import { evaluatePublication, unverifiedSystems } from "../src/lib/content/publication";
import { getReviewState } from "../src/lib/content/review-state";
import { toIsoDate } from "../src/lib/dates";

const today = process.env.CONTENT_CHECK_DATE ?? toIsoDate(new Date());
const strictReviews = process.env.CONTENT_STRICT_REVIEWS === "true";
const errors: string[] = [];
const warnings: string[] = [];
let total = 0;

const { reviewers, errors: reviewerErrors } = loadReviewers();
for (const e of reviewerErrors) errors.push(`${e.file}\n    ${e.issues.join("\n    ")}`);

for (const name of Object.keys(collections) as CollectionName[]) {
  const { entries, errors: loadErrors } = loadCollection(name);
  total += entries.length;
  for (const e of loadErrors) errors.push(`${e.file}\n    ${e.issues.join("\n    ")}`);

  for (const { file, data } of entries) {
    if (data.status !== "published") continue;

    const result = evaluatePublication(name, data, reviewers);
    if (!result.publishable) {
      errors.push(`${file} is marked published but is not publishable:\n    ${result.problems.join("\n    ")}`);
    }

    const state = getReviewState(data, today);
    if (state === "review-soon") warnings.push(`${file}: review due ${data.nextReview}`);
    const lapsed = strictReviews ? errors : warnings;
    if (state === "review-due") lapsed.push(`${file}: review was due ${data.nextReview} (public notice showing)`);
    if (state === "overdue") lapsed.push(`${file}: review overdue since ${data.nextReview} (removed from listings)`);
    if (state === "expired")
      lapsed.push(`${file}: rules ended ${data.applicability.effectiveTo}; mark superseded or withdrawn`);

    const unverified = unverifiedSystems(data);
    if (unverified.length) {
      warnings.push(
        `${file}: references unverified retirement systems (${unverified.join(", ")}); launch gate will fail`,
      );
    }
  }
}

console.log(`content: ${total} entries checked, ${reviewers.length} reviewers registered (as of ${today})`);
for (const w of warnings) console.warn(`  warn  ${w}`);
for (const e of errors) console.error(`  error ${e}`);

if (errors.length) {
  console.error(`content: ${errors.length} error(s)`);
  process.exit(1);
}
console.log("content: ok");
