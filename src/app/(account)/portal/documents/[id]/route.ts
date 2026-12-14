import type { Route } from "next";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { caseLimits } from "@/config/family-cases";
import { isId } from "@/lib/family/documents/paths";
import { documentsConfigured, viewLink } from "@/lib/family/documents/storage";
import { getViewer, signInPath } from "@/lib/family/session";
import { familyPortalConfigured, portalClient } from "@/lib/supabase/server";

/**
 * Opens one document. The database decides whether the signed-in person may
 * (open_family_document, which also writes the opening into the request's
 * history), then the browser is sent to a storage link that works for
 * caseLimits.documentLinkSeconds. The link is made fresh each time and never
 * shown on a page, so it can't be copied from one.
 *
 * A document that's gone (deleted, removed, or its request purged) sends the
 * person back to their list with a plain notice, never an error page.
 */
export async function GET(_request: NextRequest, { params }: RouteContext<"/portal/documents/[id]">) {
  const { id } = await params;
  const here = `/portal/documents/${id}`;
  if (!familyPortalConfigured()) redirect(signInPath(here));
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(here));

  const gone = (viewer.isStaff ? "/staff?document=gone" : "/portal?document=gone") as Route;
  if (!isId(id) || !documentsConfigured()) redirect(gone);
  const supabase = await portalClient();
  const { data: path, error } = await supabase.rpc("open_family_document", { p_id: id });
  if (error || !path) redirect(gone);
  const link = await viewLink(path, caseLimits.documentLinkSeconds);
  if (!link) redirect(gone);

  const response = NextResponse.redirect(link, 302);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
