/**
 * Official sources the site points visitors to for confirmation. Root
 * addresses only: reviewers attach the specific pages to each content entry
 * (content/*.mdx `sources`). Linking to a source never implies affiliation;
 * MISSION 20 is independent of all of them (src/config/business.ts).
 */
export const officialSources = {
  militaryPay: { name: "Military Compensation (U.S. Department of Defense)", url: "https://militarypay.defense.gov" },
  dfas: { name: "Defense Finance and Accounting Service", url: "https://www.dfas.mil" },
  tricare: { name: "TRICARE", url: "https://www.tricare.mil" },
  va: { name: "U.S. Department of Veterans Affairs", url: "https://www.va.gov" },
  tsp: { name: "Thrift Savings Plan", url: "https://www.tsp.gov" },
  ssa: { name: "Social Security Administration", url: "https://www.ssa.gov" },
  investor: { name: "Investor.gov (U.S. Securities and Exchange Commission)", url: "https://www.investor.gov" },
  militaryOneSource: { name: "Military OneSource", url: "https://www.militaryonesource.mil" },
} as const;

export type OfficialSourceId = keyof typeof officialSources;
