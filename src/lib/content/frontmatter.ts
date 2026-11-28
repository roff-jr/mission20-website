import { parse } from "yaml";

/**
 * Splits a Markdown/MDX file into YAML front matter and body.
 * Uses the YAML 1.2 core schema, so dates stay strings ("2026-11-28").
 */
export function parseFrontmatter(raw: string): { data: unknown; body: string } {
  const text = raw.replace(/^﻿/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) {
    throw new Error("Missing front matter: the file must start with a --- block");
  }
  const data = parse(match[1], { schema: "core" }) ?? {};
  return { data, body: match[2] };
}
