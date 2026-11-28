/**
 * Loads and validates content from /content.
 *
 * Synchronous reads on purpose: with Cache Components, synchronous I/O
 * completes during prerendering and becomes part of the static output.
 * Files starting with "_" and README files are ignored.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import type { z } from "zod";
import { parse } from "yaml";
import { parseFrontmatter } from "./frontmatter";
import {
  BenefitTopicSchema,
  GlossaryTermSchema,
  ResourceSchema,
  ReviewerRegistrySchema,
  type BenefitTopic,
  type GlossaryTerm,
  type Resource,
  type Reviewer,
} from "./schema";

export const collections = {
  benefits: BenefitTopicSchema,
  resources: ResourceSchema,
  glossary: GlossaryTermSchema,
} as const;

export type CollectionName = keyof typeof collections;

export type LoadedEntry<T> = { file: string; data: T; body: string };
export type LoadError = { file: string; issues: string[] };
export type LoadResult<T> = { entries: LoadedEntry<T>[]; errors: LoadError[] };

type CollectionType = {
  benefits: BenefitTopic;
  resources: Resource;
  glossary: GlossaryTerm;
};

export function contentRoot(): string {
  return join(process.cwd(), "content");
}

function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const where = issue.path.length ? issue.path.join(".") : "(root)";
    return `${where}: ${issue.message}`;
  });
}

export function loadCollection<N extends CollectionName>(
  name: N,
  root: string = contentRoot(),
): LoadResult<CollectionType[N]> {
  const dir = join(root, name);
  const result: LoadResult<CollectionType[N]> = { entries: [], errors: [] };
  if (!existsSync(dir)) return result;

  const files = readdirSync(dir)
    .filter((f) => [".md", ".mdx"].includes(extname(f)))
    .filter((f) => !f.startsWith("_") && f.toLowerCase() !== "readme.md")
    .sort();

  const seenIds = new Map<string, string>();

  for (const fileName of files) {
    const file = join(name, fileName);
    try {
      const { data, body } = parseFrontmatter(readFileSync(join(dir, fileName), "utf8"));
      const parsed = collections[name].safeParse(data);
      if (!parsed.success) {
        result.errors.push({ file, issues: formatIssues(parsed.error) });
        continue;
      }
      const entry = parsed.data as CollectionType[N];
      const expectedId = basename(fileName, extname(fileName));
      if (entry.id !== expectedId) {
        result.errors.push({ file, issues: [`id "${entry.id}" must match the file name "${expectedId}"`] });
        continue;
      }
      const duplicate = seenIds.get(entry.id);
      if (duplicate) {
        result.errors.push({ file, issues: [`Duplicate id "${entry.id}" (also in ${duplicate})`] });
        continue;
      }
      seenIds.set(entry.id, file);
      result.entries.push({ file, data: entry, body });
    } catch (error) {
      result.errors.push({ file, issues: [(error as Error).message] });
    }
  }
  return result;
}

export function loadReviewers(root: string = contentRoot()): { reviewers: Reviewer[]; errors: LoadError[] } {
  const file = join(root, "reviewers.yaml");
  if (!existsSync(file)) return { reviewers: [], errors: [] };
  try {
    const parsed = ReviewerRegistrySchema.safeParse(parse(readFileSync(file, "utf8"), { schema: "core" }) ?? {});
    if (!parsed.success)
      return { reviewers: [], errors: [{ file: "reviewers.yaml", issues: formatIssues(parsed.error) }] };
    const ids = parsed.data.reviewers.map((r) => r.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length) {
      return {
        reviewers: [],
        errors: [{ file: "reviewers.yaml", issues: [`Duplicate reviewer ids: ${dupes.join(", ")}`] }],
      };
    }
    return { reviewers: parsed.data.reviewers, errors: [] };
  } catch (error) {
    return { reviewers: [], errors: [{ file: "reviewers.yaml", issues: [(error as Error).message] }] };
  }
}
