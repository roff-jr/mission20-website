/** Banned-phrase scanning, shared by scripts/check-copy.ts and its tests. */
import { bannedPhrases, IGNORE_MARKER, type BannedPhrase } from "@/config/banned-phrases";

export type CopyFinding = {
  line: number;
  column: number;
  match: string;
  level: BannedPhrase["level"];
  reason: string;
};

export function lintCopy(text: string, phrases: readonly BannedPhrase[] = bannedPhrases): CopyFinding[] {
  const findings: CopyFinding[] = [];
  text.split(/\r?\n/).forEach((lineText, index) => {
    if (lineText.includes(IGNORE_MARKER)) return;
    for (const phrase of phrases) {
      const pattern = new RegExp(
        phrase.pattern.source,
        phrase.pattern.flags.includes("g") ? phrase.pattern.flags : `${phrase.pattern.flags}g`,
      );
      for (const m of lineText.matchAll(pattern)) {
        findings.push({
          line: index + 1,
          column: (m.index ?? 0) + 1,
          match: m[0],
          level: phrase.level,
          reason: phrase.reason,
        });
      }
    }
  });
  return findings.sort((a, b) => a.line - b.line || a.column - b.column);
}
