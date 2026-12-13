import { z } from "zod";
import {
  branches,
  caseCategories,
  caseLimits,
  consentNeeded,
  relationships,
  type Branch,
  type CaseCategory,
  type Relationship,
} from "@/config/family-cases";
import { detectSensitive } from "@/lib/sensitive";

/**
 * The family assistance request, validated on the server. The database runs
 * the same checks again (lengths, allowed values, the identifier backstop);
 * this layer exists to give a clear answer instead of a refusal.
 */

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const noSensitive = (s: string) => detectSensitive(s) === null;
const slugs = <T extends string>(list: ReadonlyArray<{ slug: T }>) => list.map((x) => x.slug) as [T, ...T[]];

export const intakeFields = [
  "scam",
  "name",
  "relationship",
  "category",
  "branch",
  "summary",
  "memberEmail",
  "acks",
] as const;
export type IntakeField = (typeof intakeFields)[number];
export type IntakeProblem = "invalid" | "sensitive" | "isYours";

export type IntakeValues = {
  scam: string;
  scamAck: string;
  name: string;
  relationship: string;
  category: string;
  branch: string;
  summary: string;
  memberEmail: string;
  ackNotOfficial: string;
  ackNotLegal: string;
  ackNoIdentifiers: string;
};

const base = z.object({
  name: z
    .string()
    .transform(clean)
    .pipe(z.string().min(1, "invalid").max(caseLimits.nameMax, "invalid").refine(noSensitive, "sensitive")),
  relationship: z.enum(slugs(relationships), "invalid"),
  category: z.enum(slugs(caseCategories), "invalid"),
  branch: z.enum(slugs(branches), "invalid"),
  summary: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(caseLimits.summaryMin, "invalid")
        .max(caseLimits.summaryMax, "invalid")
        .refine(noSensitive, "sensitive"),
    ),
  memberEmail: z.string().transform((s) => clean(s).toLowerCase()),
});

export type Intake = {
  name: string;
  relationship: Relationship;
  category: CaseCategory;
  branch: Branch;
  summary: string;
  memberEmail: string | null;
};

export type IntakeResult =
  { ok: true; intake: Intake } | { ok: false; errors: Partial<Record<IntakeField, IntakeProblem>> };

/** `ownEmail` is the signed-in address: the service member must confirm from a different one. */
export function parseIntake(v: IntakeValues, ownEmail: string): IntakeResult {
  const errors: Partial<Record<IntakeField, IntakeProblem>> = {};

  const scamOk = v.scam === "no" || (v.scam === "yes" && v.scamAck === "on");
  if (!scamOk) errors.scam = "invalid";

  const parsed = base.safeParse(v);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0]) as IntakeField;
      errors[field] ??= issue.message === "sensitive" ? "sensitive" : "invalid";
    }
  }

  if (v.ackNotOfficial !== "on" || v.ackNotLegal !== "on" || v.ackNoIdentifiers !== "on") errors.acks = "invalid";

  let memberEmail: string | null = null;
  if (parsed.success && consentNeeded(parsed.data.relationship, parsed.data.category)) {
    const email = parsed.data.memberEmail;
    if (!z.email().max(200).safeParse(email).success) errors.memberEmail = "invalid";
    else if (email === ownEmail.toLowerCase()) errors.memberEmail = "isYours";
    else memberEmail = email;
  }

  if (!parsed.success || Object.keys(errors).length) return { ok: false, errors };
  const { name, relationship, category, branch, summary } = parsed.data;
  return { ok: true, intake: { name, relationship, category, branch, summary, memberEmail } };
}

export const messageSchema = z
  .string()
  .transform(clean)
  .pipe(z.string().min(1, "invalid").max(caseLimits.messageMax, "invalid").refine(noSensitive, "sensitive"));
