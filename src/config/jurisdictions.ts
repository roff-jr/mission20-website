/**
 * Jurisdictions the content system understands.
 *
 * MVP scope: US federal only. To add one (a state, or another country's
 * system), add an entry here and set `active: true` once content and reviewers
 * exist for it. Schemas derive their allowed values from this list, so no
 * other code needs to change.
 */
export const jurisdictions = [
  {
    id: "us-federal",
    label: "United States — federal",
    shortLabel: "US FEDERAL",
    country: "US",
    level: "federal",
    active: true,
  },
] as const;

export type JurisdictionId = (typeof jurisdictions)[number]["id"];

export const jurisdictionIds = jurisdictions.map((j) => j.id) as [JurisdictionId, ...JurisdictionId[]];

export function getJurisdiction(id: JurisdictionId) {
  const found = jurisdictions.find((j) => j.id === id);
  if (!found) throw new Error(`Unknown jurisdiction "${id}"`);
  return found;
}
