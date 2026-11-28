/**
 * Placeholders for information MISSION 20 has not supplied yet.
 *
 * Never invent a founder, licence, address, credential or statistic. Use
 * `placeholder("FOUNDER NAME")`. It renders as a visible amber token in
 * development and previews, and the launch gate (`npm run launch:check`)
 * fails a production build while any remain.
 */

export type Placeholder = { readonly __placeholder: string };

/** A value that is either supplied and verified, or still a placeholder. */
export type Supplied<T> = T | Placeholder;

export function placeholder(name: string): Placeholder {
  const normalized = name.trim().toUpperCase();
  if (!normalized) throw new Error("Placeholder name cannot be empty");
  return Object.freeze({ __placeholder: normalized });
}

export function isPlaceholder(value: unknown): value is Placeholder {
  return (
    typeof value === "object" &&
    value !== null &&
    "__placeholder" in value &&
    typeof (value as Placeholder).__placeholder === "string"
  );
}

/** Text form, e.g. "[FOUNDER NAME]". */
export function placeholderText(value: Placeholder): string {
  return `[${value.__placeholder}]`;
}

/** Recursively collects every placeholder inside a config object. */
export function collectPlaceholders(value: unknown, path = ""): Array<{ path: string; name: string }> {
  if (isPlaceholder(value)) return [{ path, name: value.__placeholder }];
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => collectPlaceholders(item, `${path}[${i}]`));
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, item]) => collectPlaceholders(item, path ? `${path}.${key}` : key));
  }
  return [];
}

/**
 * Matches bracketed placeholder text written directly into copy or HTML,
 * e.g. "[COMPANY ADDRESS]". Requires 4+ characters starting with a capital
 * letter, so "[1]" footnotes and "[BRS]"-style acronyms don't match.
 */
export const PLACEHOLDER_TEXT_PATTERN = /\[[A-Z][A-Z0-9 &/'’.,—–-]{3,80}\]/g;
