/**
 * What the portal's forms accept. The browser runs the same checks for quick
 * feedback, the server runs them again, and the database has the last word.
 */
import { z } from "zod";
import {
  applyingForValues,
  assistanceValues,
  branchValues,
  portalLimits,
  relationshipChoices,
  retirementDateApplies,
  retirementStatusValues,
  serviceStatusValues,
  type ApplyingFor,
} from "@/config/portal";
import { isCountry } from "@/config/countries";
import { detectSensitive, sensitiveMessage } from "@/lib/sensitive";

export type FieldErrors = Record<string, string>;

/** One message per field, the first that applies. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

const text = (max: number, empty: string) =>
  z
    .string({ error: empty })
    .trim()
    .min(1, empty)
    .max(max, `Keep this to ${max.toLocaleString("en-US")} characters or fewer.`)
    .superRefine((value, ctx) => {
      const kind = detectSensitive(value);
      if (kind) ctx.addIssue({ code: "custom", message: sensitiveMessage[kind] });
    });

const personName = (empty: string) =>
  text(portalLimits.nameMax, empty).refine((v) => v.length >= 2, "Enter at least 2 characters.");

export const email = z
  .string({ error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address.")
  .max(254, "That address is too long.")
  .pipe(z.email("Check the email address. It should look like name@example.com."));

export const phone = z
  .string({ error: "Enter a phone number." })
  .trim()
  .min(1, "Enter a phone number.")
  .regex(/^\+?[0-9 ().-]{7,25}$/, "Use digits, spaces and + ( ) - only, for example +1 555 010 0100.");

export const country = z.string({ error: "Choose a country." }).refine(isCountry, "Choose a country.");

export const newPassword = z
  .string({ error: "Choose a password." })
  .min(portalLimits.passwordMin, `Use at least ${portalLimits.passwordMin} characters.`)
  .refine(
    (v) => new TextEncoder().encode(v).length <= portalLimits.passwordMax,
    `Use ${portalLimits.passwordMax} characters or fewer.`,
  );

export const registerSchema = z
  .object({ fullName: personName("Enter your full name."), email, password: newPassword, agree: z.string().optional() })
  .superRefine((v, ctx) => {
    if (v.password.toLowerCase().includes(v.email.split("@")[0]) && v.email.split("@")[0].length > 3)
      ctx.addIssue({ code: "custom", path: ["password"], message: "Don't use your email address in the password." });
    if (v.agree !== "on")
      ctx.addIssue({
        code: "custom",
        path: ["agree"],
        message: "Please read and accept the terms and privacy notice.",
      });
  });

export const signInSchema = z.object({
  email,
  password: z.string({ error: "Enter your password." }).min(1, "Enter your password.").max(200, "Enter your password."),
});

export const profileSchema = z.object({
  fullName: personName("Enter your full name."),
  phone: z.union([z.literal(""), phone]),
  country: z.union([z.literal(""), country]),
});

const one = <T extends string>(options: [T, ...T[]], message: string) => z.enum(options, { error: message });
const optionalText = (max: number) => z.union([z.literal(""), text(max, "")]).optional();

const year = 365.25 * 24 * 60 * 60 * 1000;

export const applicationSchema = z
  .object({
    request_id: z.uuid("Reload the page and try again."),
    applying_for: one(applyingForValues, "Say who you're applying for."),
    relationship: z.string().trim().max(60, "Keep this to 60 characters or fewer.").optional(),
    applicant_name: personName("Enter your full name."),
    applicant_email: email,
    applicant_phone: phone,
    applicant_country: country,
    member_name: personName("Enter the service member's full legal name.").optional().or(z.literal("")),
    branch: one(branchValues, "Choose a branch."),
    branch_other: optionalText(80),
    member_country: country,
    service_status: one(serviceStatusValues, "Choose the current service status."),
    years_of_service: z
      .string({ error: "Enter the years of service." })
      .trim()
      .regex(/^\d{1,2}$/, "Enter whole years, from 0 to 60.")
      .refine((v) => Number(v) <= 60, "Enter whole years, from 0 to 60."),
    rank: optionalText(60),
    retirement_status: one(retirementStatusValues, "Choose the retirement status."),
    estimated_retirement: z.string().optional(),
    assistance_type: one(assistanceValues, "Choose the kind of help you're looking for."),
    situation: text(portalLimits.situationMax, "Tell us about your situation.").refine(
      (v) => v.length >= portalLimits.situationMin,
      "Please tell us a little more, at least a sentence or two.",
    ),
    acknowledged: z.literal("on", { error: "Please read and tick this before you send." }),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    const choices = relationshipChoices[v.applying_for as ApplyingFor];
    if (choices && !choices.includes(v.relationship ?? "")) issue("relationship", "Choose your relationship.");
    if ((v.applying_for === "other-family" || v.applying_for === "other") && !v.relationship)
      issue("relationship", "Say how you know the service member.");
    if (v.applying_for !== "self" && !v.member_name)
      issue("member_name", "Enter the service member's full legal name.");
    if (v.branch === "other" && (v.branch_other ?? "").length < 2) issue("branch_other", "Say which force it is.");
    if (retirementDateApplies.includes(v.retirement_status) && v.estimated_retirement) {
      const date = Date.parse(v.estimated_retirement);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v.estimated_retirement) || Number.isNaN(date))
        issue("estimated_retirement", "Enter a date, or leave this empty.");
      else if (Math.abs(date - Date.now()) > 45 * year) issue("estimated_retirement", "Check the year.");
    }
  });

export type ApplicationInput = z.output<typeof applicationSchema>;

/** The shape submit_application takes: answers that don't apply are left out. */
export function applicationPayload(v: ApplicationInput): Record<string, string | number | boolean | null> {
  const self = v.applying_for === "self";
  return {
    request_id: v.request_id,
    applying_for: v.applying_for,
    relationship: self ? "Self" : (v.relationship ?? ""),
    applicant_name: v.applicant_name,
    applicant_email: v.applicant_email,
    applicant_phone: v.applicant_phone,
    applicant_country: v.applicant_country,
    member_name: self ? v.applicant_name : (v.member_name ?? ""),
    branch: v.branch,
    branch_other: v.branch === "other" ? (v.branch_other ?? null) : null,
    member_country: v.member_country,
    service_status: v.service_status,
    years_of_service: Number(v.years_of_service),
    rank: v.rank || null,
    retirement_status: v.retirement_status,
    estimated_retirement:
      retirementDateApplies.includes(v.retirement_status) && v.estimated_retirement ? v.estimated_retirement : null,
    assistance_type: v.assistance_type,
    situation: v.situation,
    acknowledged: true,
  };
}

/** Message, note and next-step text. */
export function boundedText(max: number, empty: string) {
  return text(max, empty);
}
