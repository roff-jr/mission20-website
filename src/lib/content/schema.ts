/**
 * Content schemas. Shape only: whether an entry may be published is decided
 * by `publication.ts`, which also needs the reviewer registry.
 *
 * Every benefits article and resource carries:
 *   sources · first publication date · last reviewed date (from reviews)
 *   · jurisdiction · applicable retirement systems · reviewer status
 *   · version and update history
 *
 * Dates are ISO strings (YYYY-MM-DD), never Date objects, so there are no
 * timezone surprises between build and browser.
 */
import { z } from "zod";
import { jurisdictionIds } from "@/config/jurisdictions";
import { retirementSystemIds, serviceComponentIds } from "@/config/retirement-systems";
import { reviewRoleIds } from "@/config/review";
import { benefitCategoryIds, resourceCategories, resourceCategoryIds, resourceFormats } from "@/config/taxonomy";

export const isoDate = z.iso.date({ error: "Use an ISO date: YYYY-MM-DD" });

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

export const SourceSchema = z.strictObject({
  title: z.string().min(3),
  publisher: z.string().min(2),
  url: z.url({ protocol: /^https$/, error: "Sources must be https URLs" }),
  kind: z.enum(["statute", "regulation", "official-guidance", "official-tool", "other"]),
  /** Date the source itself was published, if stated. */
  published: isoDate.optional(),
  /** Date the source was last updated, if stated. */
  updated: isoDate.optional(),
  /** Date someone at MISSION 20 last checked the source. Required. */
  accessed: isoDate,
  note: z.string().optional(),
});

export const ApplicabilitySchema = z
  .strictObject({
    jurisdiction: z.enum(jurisdictionIds),
    retirementSystems: z.union([z.literal("all"), z.array(z.enum(retirementSystemIds)).min(1)]),
    components: z.union([z.literal("all"), z.array(z.enum(serviceComponentIds)).min(1)]).default("all"),
    /** The rules described took effect on this date. */
    effectiveFrom: isoDate.optional(),
    /** The rules described stopped applying on this date. */
    effectiveTo: isoDate.optional(),
  })
  .refine((a) => !a.effectiveFrom || !a.effectiveTo || a.effectiveFrom <= a.effectiveTo, {
    message: "effectiveFrom must be on or before effectiveTo",
    path: ["effectiveTo"],
  });

export const ReviewRecordSchema = z.strictObject({
  role: z.enum(reviewRoleIds),
  /** Reviewer id from content/reviewers.yaml. */
  reviewer: slug,
  date: isoDate,
  /** The content version this review covers. */
  version: z.int().positive(),
  outcome: z.enum(["approved", "changes-requested"]),
  notes: z.string().optional(),
});

export const VersionRecordSchema = z.strictObject({
  version: z.int().positive(),
  date: isoDate,
  kind: z.enum(["created", "rule-change", "correction", "source-update", "editorial"]),
  summary: z.string().min(3),
});

export const statusValues = ["draft", "in-review", "published", "superseded", "withdrawn"] as const;

const entryFields = {
  id: slug,
  title: z.string().min(3).max(120),
  summary: z.string().min(20).max(320),
  status: z.enum(statusValues),
  version: z.int().positive(),
  history: z.array(VersionRecordSchema).min(1),
  /** First publication date. Required once published. */
  published: isoDate.optional(),
  /** When the next scheduled review falls due. Required once published. */
  nextReview: isoDate.optional(),
  applicability: ApplicabilitySchema,
  sources: z.array(SourceSchema).default([]),
  reviews: z.array(ReviewRecordSchema).default([]),
  supersededBy: slug.optional(),
};

type EntryShape = {
  status: (typeof statusValues)[number];
  version: number;
  history: Array<{ version: number }>;
  published?: string;
  nextReview?: string;
  sources: unknown[];
  supersededBy?: string;
  reviews: Array<{ version: number }>;
};

/** Structural rules that hold for every collection. */
function checkEntry(entry: EntryShape, ctx: z.RefinementCtx) {
  const versions = entry.history.map((h) => h.version);
  if (new Set(versions).size !== versions.length) {
    ctx.addIssue({ code: "custom", path: ["history"], message: "History has duplicate versions" });
  }
  if (Math.max(...versions) !== entry.version) {
    ctx.addIssue({
      code: "custom",
      path: ["version"],
      message: `version (${entry.version}) must equal the latest version in history (${Math.max(...versions)})`,
    });
  }
  for (const review of entry.reviews) {
    if (review.version > entry.version) {
      ctx.addIssue({
        code: "custom",
        path: ["reviews"],
        message: `A review covers version ${review.version}, which doesn't exist yet`,
      });
    }
  }
  if (entry.status === "published") {
    if (!entry.published)
      ctx.addIssue({ code: "custom", path: ["published"], message: "Published entries need a first publication date" });
    if (!entry.nextReview)
      ctx.addIssue({ code: "custom", path: ["nextReview"], message: "Published entries need a next review date" });
    if (entry.sources.length === 0)
      ctx.addIssue({ code: "custom", path: ["sources"], message: "Published entries need at least one source" });
  }
  if (entry.status === "superseded" && !entry.supersededBy) {
    ctx.addIssue({ code: "custom", path: ["supersededBy"], message: "Superseded entries must name their replacement" });
  }
}

export const BenefitTopicSchema = z
  .strictObject({
    ...entryFields,
    category: z.enum(benefitCategoryIds),
    /** Position within its vault drawer. */
    order: z.int().nonnegative().default(0),
  })
  .superRefine(checkEntry);

export const ResourceSchema = z
  .strictObject({
    ...entryFields,
    category: z.enum(resourceCategoryIds),
    /** Index code, e.g. "RB-03". Prefix must match the category code. */
    code: z.string().regex(/^[A-Z]{2}-\d{2}$/, "Use a code like RB-03"),
    format: z.enum(resourceFormats),
  })
  .superRefine(checkEntry)
  .superRefine((entry, ctx) => {
    const expected = resourceCategories.find((c) => c.id === entry.category)?.code;
    if (expected && !entry.code.startsWith(`${expected}-`)) {
      ctx.addIssue({
        code: "custom",
        path: ["code"],
        message: `Code must start with ${expected}- for category ${entry.category}`,
      });
    }
  });

export const GlossaryTermSchema = z
  .strictObject({
    ...entryFields,
    /** Which reviewer domain the definition belongs to. */
    domain: z.enum(["benefits", "financial", "general"]),
    abbreviation: z.string().optional(),
  })
  .superRefine(checkEntry);

export const ReviewerSchema = z.strictObject({
  id: slug,
  name: z.string().min(2),
  roles: z.array(z.enum(reviewRoleIds)).min(1),
  /** Credentials exactly as supplied by the reviewer. Never paraphrased or invented. */
  credentials: z.string().min(2),
  affiliation: z.string().optional(),
  /** Who at MISSION 20 confirmed the credentials, and when. */
  verifiedBy: z.string().min(2),
  verifiedOn: isoDate,
  /** Whether the reviewer agreed to be named on the public site. */
  publicDisplay: z.boolean().default(false),
});

export const ReviewerRegistrySchema = z.strictObject({
  reviewers: z.array(ReviewerSchema).default([]),
});

export type Source = z.infer<typeof SourceSchema>;
export type Applicability = z.infer<typeof ApplicabilitySchema>;
export type ReviewRecord = z.infer<typeof ReviewRecordSchema>;
export type VersionRecord = z.infer<typeof VersionRecordSchema>;
export type BenefitTopic = z.infer<typeof BenefitTopicSchema>;
export type Resource = z.infer<typeof ResourceSchema>;
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
export type Reviewer = z.infer<typeof ReviewerSchema>;
export type ContentStatus = (typeof statusValues)[number];
