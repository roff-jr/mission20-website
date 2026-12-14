import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { BUCKETS } from "@/lib/family/documents/paths";
import {
  deletionsDone,
  documentsConfigured,
  queuedDeletions,
  removePaths,
  staleIncoming,
  sweepStaleDocuments,
} from "@/lib/family/documents/storage";

/**
 * The hourly file sweep, run by a Vercel schedule at 53 minutes past the
 * hour (vercel.json), 30 minutes after the database purges closed requests.
 * It deletes the stored files the database has let go of, so every file is
 * gone within 72 hours of its request closing.
 *
 * Vercel sends "Authorization: Bearer <CRON_SECRET>" to a path schedule.
 * Anyone else gets 401 and nothing happens. Deleting a file that's already
 * gone counts as done, so a run that repeats is harmless.
 */

const BUDGET_MS = 25_000;
const BATCH = 1000;
/** An upload link lasts 2 hours, so an original older than this has no upload in flight. */
const LEFTOVER_MS = 3 * 60 * 60 * 1000;
const noStore = { "Cache-Control": "private, no-store, max-age=0" };

export const maxDuration = 60;

function authorized(header: string | null): boolean {
  const secret = serverEnv().CRON_SECRET;
  if (!secret || !header) return false;
  const given = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("authorization"))) {
    return new NextResponse("Unauthorized", { status: 401, headers: noStore });
  }
  if (!documentsConfigured()) {
    return NextResponse.json({ error: "not configured" }, { status: 503, headers: noStore });
  }
  const started = Date.now();

  // 1. Uploads that never finished become refusals, and day-old refusals go.
  const swept = (await sweepStaleDocuments()) ?? 0;

  // 2. The deletion queue, one batch at a time, while there's time.
  let deleted = 0;
  const buckets = new Set<string>(Object.values(BUCKETS));
  while (Date.now() - started < BUDGET_MS) {
    const batch = await queuedDeletions(BATCH);
    if (!batch?.length) break;
    const done: number[] = [];
    for (const bucket of buckets) {
      const rows = batch.filter((row) => row.bucket === bucket);
      if (
        rows.length &&
        (await removePaths(
          bucket,
          rows.map((row) => row.path),
        ))
      ) {
        done.push(...rows.map((row) => row.id));
      }
    }
    // Storage refused everything: stop and try again next hour.
    if (!done.length || !(await deletionsDone(done))) break;
    deleted += done.length;
    if (batch.length < BATCH) break;
  }

  // 3. Originals that arrived after their row was given up on.
  let leftovers = 0;
  if (Date.now() - started < BUDGET_MS) {
    const stale = await staleIncoming(LEFTOVER_MS);
    if (stale?.length && (await removePaths(BUCKETS.incoming, stale))) leftovers = stale.length;
  }

  return NextResponse.json({ swept, deleted: deleted + leftovers }, { headers: noStore });
}
