import { actionErrors } from "@/copy/portal";

type DbError = { message?: string; code?: string } | null | undefined;

/** The code a database function raised, or "check-failed" when a column's own rule refused the text. */
export function dbCode(error: DbError): string {
  if (!error) return "";
  if (error.code === "23514" || error.code === "22001") return "check-failed";
  return error.message ?? "failed";
}

/** The same thing in words for the person at the screen. Never the raw database message. */
export function dbMessage(error: DbError): string {
  return actionErrors[dbCode(error)] ?? actionErrors.failed;
}
