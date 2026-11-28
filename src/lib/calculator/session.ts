import { z } from "zod";
import { CONSOLE_KEY } from "@/lib/console-session";
import { answersSchema, assumptionsSchema, defaultAssumptions, protectionSchema } from "./model";

/**
 * The console's saved state, in this browser tab only (sessionStorage, the
 * same record the homepage console starts). Validated on every read: a
 * damaged or old record is treated as partial answers, never trusted.
 */
export const savedSchema = z.object({
  answers: answersSchema.partial().default({}),
  protection: protectionSchema.nullable().default(null),
  assumptions: assumptionsSchema.default(defaultAssumptions),
  completedAt: z.string().nullable().default(null),
});
export type Saved = z.infer<typeof savedSchema>;

const empty = (): Saved => savedSchema.parse({});

export function readSaved(): Saved {
  try {
    const raw = window.sessionStorage.getItem(CONSOLE_KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw) as { answers?: unknown };
    const parsed = savedSchema.safeParse(data);
    if (parsed.success) return parsed.data;
    // Keep whatever answers are still valid.
    const answers = answersSchema.partial().safeParse(data.answers);
    return { ...empty(), answers: answers.success ? answers.data : {} };
  } catch {
    return empty();
  }
}

export function writeSaved(saved: Saved): void {
  try {
    window.sessionStorage.setItem(CONSOLE_KEY, JSON.stringify(saved));
  } catch {
    // Storage unavailable: the console still works for this page view.
  }
}

export function clearSaved(): void {
  try {
    window.sessionStorage.removeItem(CONSOLE_KEY);
  } catch {
    // nothing to clear
  }
}
