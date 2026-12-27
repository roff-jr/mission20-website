import { NextResponse, type NextRequest } from "next/server";
import { referencePattern } from "@/config/portal";
import { caseByReference, unreadCounts } from "@/lib/portal/data";
import { getViewer } from "@/lib/portal/session";
import { portalClient, portalConfigured } from "@/lib/supabase/server";

/**
 * What open portal pages ask every few seconds. Reads only, as the signed-in
 * person, so row level security decides what the answer can contain.
 *
 *   /live                        unread counts, as an applicant
 *   /live?as=admin               unread counts for the administrator pages
 *   /live?case=M20-…&after=123   messages newer than 123 on that case, the
 *                                last of the reader's own that was read, and
 *                                the case's status
 */
const answer = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });

export async function GET(request: NextRequest) {
  const viewer = portalConfigured() ? await getViewer() : null;
  if (!viewer) return answer({ error: "signed-out" }, 401);

  const reference = request.nextUrl.searchParams.get("case");
  if (reference === null) {
    const as = viewer.isTeam && request.nextUrl.searchParams.get("as") === "admin" ? "admin" : "applicant";
    return answer({ ...(await unreadCounts(as)), team: viewer.isTeam });
  }

  const after = Number(request.nextUrl.searchParams.get("after") ?? 0);
  if (!referencePattern.test(reference) || !Number.isSafeInteger(after) || after < 0)
    return answer({ error: "input" }, 400);
  const found = await caseByReference(reference);
  if (!found) return answer({ error: "not-found" }, 404);

  const own = found.applicant_id === viewer.id ? "applicant" : "admin";
  const supabase = await portalClient();
  const [fresh, seen] = await Promise.all([
    supabase
      .from("case_messages")
      .select("id, sender_kind, sender_name, kind, body, created_at, read_at")
      .eq("case_id", found.id)
      .gt("id", after)
      .order("id")
      .limit(100),
    supabase
      .from("case_messages")
      .select("id")
      .eq("case_id", found.id)
      .eq("sender_kind", own)
      .not("read_at", "is", null)
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (fresh.error || seen.error) return answer({ error: "unavailable" }, 503);
  return answer({ messages: fresh.data, readUpTo: seen.data?.id ?? 0, status: found.status });
}
