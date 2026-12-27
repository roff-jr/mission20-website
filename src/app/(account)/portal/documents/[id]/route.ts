import type { Route } from "next";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { portalLimits } from "@/config/portal";
import { isId } from "@/lib/portal/documents/paths";
import { documentsConfigured, viewLink } from "@/lib/portal/documents/storage";
import { getViewer, signInPath } from "@/lib/portal/session";
import { portalClient, portalConfigured } from "@/lib/supabase/server";

/**
 * Opens one document. The database decides whether the signed-in person may
 * (open_case_document, which also writes the opening to the audit log), then
 * the browser is sent to a storage link that works for a few minutes. The
 * link is made fresh each time and never shown on a page.
 *
 * A document that's gone, or that belongs to someone else, sends the person
 * back to their own list with a plain notice.
 */
export async function GET(_request: NextRequest, { params }: RouteContext<"/portal/documents/[id]">) {
  const { id } = await params;
  const viewer = portalConfigured() ? await getViewer() : null;
  if (!viewer) redirect(signInPath("/portal/documents"));

  const gone = (viewer.isTeam ? "/admin/cases?document=gone" : "/portal/documents?document=gone") as Route;
  if (!isId(id) || !documentsConfigured()) redirect(gone);
  const supabase = await portalClient();
  const { data: path, error } = await supabase.rpc("open_case_document", { p_id: id });
  if (error || !path) redirect(gone);
  const link = await viewLink(path, portalLimits.documentLinkSeconds);
  if (!link) redirect(gone);

  const response = NextResponse.redirect(link, 302);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
