import type { FieldErrors } from "./validate";

/** What a portal form's action hands back. Passwords are never in `values`. */
export type FormState = {
  status: "idle" | "error" | "done";
  /** A sentence about the whole form. */
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string>;
  /** Which offer to show with the message, such as a fresh confirmation link. */
  offer?: "resend";
};

export const idle: FormState = { status: "idle" };

export function textValues(form: FormData, keep: readonly string[]): Record<string, string> {
  return Object.fromEntries(
    keep.map((k) => {
      const value = form.get(k);
      return [k, typeof value === "string" ? value : ""];
    }),
  );
}
