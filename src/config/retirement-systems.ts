/**
 * Military retirement systems that content can be tagged with.
 *
 * Names only. No formulas live here or anywhere else in the codebase until a
 * qualified benefits reviewer supplies, sources and approves them.
 *
 * `verified: false` means the entry (name, scope and description) has not yet
 * been confirmed by the benefits reviewer. The launch gate fails while
 * published content references an unverified system.
 */
import { placeholder, type Supplied } from "@/lib/placeholder";
import type { JurisdictionId } from "./jurisdictions";

export type RetirementSystem = {
  id: string;
  jurisdiction: JurisdictionId;
  name: string;
  shortName: string;
  aliases: readonly string[];
  description: Supplied<string>;
  verified: boolean;
};

const pendingDescription = () => placeholder("DESCRIPTION — BENEFITS REVIEWER");

export const retirementSystems = [
  {
    id: "final-pay",
    jurisdiction: "us-federal",
    name: "Final Pay",
    shortName: "FINAL PAY",
    aliases: [],
    description: pendingDescription(),
    verified: false,
  },
  {
    id: "high-36",
    jurisdiction: "us-federal",
    name: "High-36",
    shortName: "HIGH-36",
    aliases: ["High-3"],
    description: pendingDescription(),
    verified: false,
  },
  {
    id: "redux",
    jurisdiction: "us-federal",
    name: "REDUX / Career Status Bonus",
    shortName: "REDUX",
    aliases: ["CSB/REDUX"],
    description: pendingDescription(),
    verified: false,
  },
  {
    id: "brs",
    jurisdiction: "us-federal",
    name: "Blended Retirement System",
    shortName: "BRS",
    aliases: [],
    description: pendingDescription(),
    verified: false,
  },
] as const satisfies readonly RetirementSystem[];

export type RetirementSystemId = (typeof retirementSystems)[number]["id"];

export const retirementSystemIds = retirementSystems.map((s) => s.id) as [RetirementSystemId, ...RetirementSystemId[]];

export function getRetirementSystem(id: RetirementSystemId): RetirementSystem {
  const found = retirementSystems.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown retirement system "${id}"`);
  return found;
}

/** Service components content can be tagged with. */
export const serviceComponents = [
  { id: "active-duty", label: "Active duty" },
  { id: "national-guard", label: "National Guard" },
  { id: "reserve", label: "Reserve" },
] as const;

export type ServiceComponentId = (typeof serviceComponents)[number]["id"];

export const serviceComponentIds = serviceComponents.map((c) => c.id) as [ServiceComponentId, ...ServiceComponentId[]];
