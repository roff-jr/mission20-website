/**
 * The planning console's answers live in this browser tab only
 * (sessionStorage): never in a URL, never sent anywhere. Closing the tab
 * clears them. Phase 06 reads and extends the same record.
 */
export const CONSOLE_KEY = "m20.console.v1";

export type ConsoleAnswers = { age?: number };

type Stored = { answers?: ConsoleAnswers & Record<string, unknown> } & Record<string, unknown>;

function readStored(): Stored {
  try {
    const raw = window.sessionStorage.getItem(CONSOLE_KEY);
    const data = raw ? (JSON.parse(raw) as Stored) : {};
    return typeof data === "object" && data ? data : {};
  } catch {
    return {};
  }
}

/** The homepage's view of the record (the full console lives in src/lib/calculator/session.ts). */
export function readConsole(): ConsoleAnswers {
  const age = readStored().answers?.age;
  return typeof age === "number" ? { age } : {};
}

export function writeConsole(answers: ConsoleAnswers): void {
  try {
    const stored = readStored();
    window.sessionStorage.setItem(
      CONSOLE_KEY,
      JSON.stringify({ ...stored, answers: { ...(stored.answers ?? {}), ...answers } }),
    );
  } catch {
    // Storage unavailable (private mode, blocked): the console still works for this page view.
  }
}

/** Whole years, 17–75. Returns the age or null. */
export function parseAge(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d{1,3}$/.test(trimmed)) return null;
  const age = Number(trimmed);
  return age >= 17 && age <= 75 ? age : null;
}
