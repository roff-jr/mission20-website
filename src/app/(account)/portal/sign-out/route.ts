import type { NextRequest } from "next/server";
import { portalClient, portalConfigured } from "@/lib/supabase/server";

/**
 * Signs out this device. An ordinary form post and a full page load, on
 * purpose: Next.js keeps recent pages in the browser to go back to, and a
 * fresh load throws those away, so nobody can press Back on a shared computer
 * and read someone's case.
 */
export async function POST(request: NextRequest) {
  // Not from a button on someone else's site. (Origin is no use here: these
  // pages send no referrer, which makes browsers send "null" for it.)
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (portalConfigured()) {
    const supabase = await portalClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  return new Response(null, {
    status: 303,
    headers: { Location: "/portal/sign-in?signed-out=1", "Cache-Control": "no-store" },
  });
}
