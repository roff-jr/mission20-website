import "server-only";
import type { Row } from "@/lib/supabase/database.types";
import { portalClient } from "@/lib/supabase/server";

/**
 * Reads of a request's documents, as the signed-in person. Row level
 * security shows a request's documents to the people who can see the request
 * (migration 0007); the filter here only picks the request.
 */

export type DocumentRow = Row<"family_documents">;

export async function caseDocuments(caseId: string): Promise<DocumentRow[]> {
  const supabase = await portalClient();
  const { data, error } = await supabase
    .from("family_documents")
    .select("*")
    .eq("case_id", caseId)
    .order("created_at")
    .limit(100);
  if (error) throw new Error("family documents: read failed");
  return data;
}
