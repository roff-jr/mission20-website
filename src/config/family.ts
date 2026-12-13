/**
 * Military Family Assistance: service facts and the official pages that
 * family procedures are written from.
 *
 * Service facts come from MISSION 20. Anything not yet supplied stays a
 * placeholder, and the launch gate blocks production until it is filled.
 *
 * Sources are specific pages, not site roots, because families act on these
 * procedures. Each one records the date someone last read it against the copy
 * in src/copy/family.ts. The launch gate blocks production when a check is
 * older than `familySourcePolicy.maxAgeMonths`.
 */
import { placeholder, type Supplied } from "@/lib/placeholder";

export const familyService = {
  /** Supplied by MISSION 20 (13 DEC 2026): family assistance costs nothing. */
  free: true,
  /** Supplied by MISSION 20 (13 DEC 2026): the longest a family waits for a reply. */
  responseTime: "within two weeks",
  /** Who reads and answers family questions, and their background. */
  staff: placeholder("FAMILY ASSISTANCE STAFF AND BACKGROUND") as Supplied<string>,
} as const;

/** Red Cross emergency line, checked against the Hero Care Network page. */
export const redCross = {
  phone: "1-877-272-7337",
  tel: "+18772727337",
} as const;

export type FamilySource = {
  name: string;
  publisher: string;
  url: string;
  /** ISO date this page was last read against the copy that cites it. */
  checked: string;
};

export const familySourcePolicy = { maxAgeMonths: 6 } as const;

const checked = "2026-12-13";

export const familySources = {
  redCross: {
    name: "Hero Care Network: emergency communication",
    publisher: "American Red Cross",
    url: "https://www.redcross.org/get-help/military-families/hero-care-network/emergency-communication.html",
    checked,
  },
  armyLeave: {
    name: "AR 600-8-10, Leaves and Passes (3 June 2020), paragraph 5-10",
    publisher: "Army Publishing Directorate",
    url: "https://armypubs.army.mil",
    checked,
  },
  teraArmy: {
    name: "Temporary Early Retirement Authority (TERA)",
    publisher: "MyArmyBenefits",
    url: "https://myarmybenefits.us.army.mil/Benefit-Library/Federal-Benefits/Temporary-Early-Retirement-Authority-(TERA)",
    checked,
  },
  teraComptroller: {
    name: "TERA guidance and reports",
    publisher: "Office of the Under Secretary (Comptroller)",
    url: "https://comptroller.war.gov/Financial-Management/Reports/tera/",
    checked,
  },
  dfasDisability: {
    name: "Disability retirement",
    publisher: "Defense Finance and Accounting Service",
    url: "https://www.dfas.mil/RetiredMilitary/disability/disability/",
    checked,
  },
  tap: {
    name: "Transition assistance programs and resources",
    publisher: "Military OneSource",
    url: "https://militaryonesource.mil/transition-retirement/separation/transition-assistance-programs-and-resources",
    checked,
  },
  sbp: {
    name: "Survivor Benefit Plan coverage",
    publisher: "Defense Finance and Accounting Service",
    url: "https://www.dfas.mil/retiredmilitary/provide/sbp/coverage/",
    checked,
  },
  legalAssistance: {
    name: "Armed Forces Legal Assistance office locator",
    publisher: "U.S. Armed Forces legal assistance",
    url: "https://legalassistance.law.af.mil/",
    checked,
  },
  vaAccredited: {
    name: "Get help from a VA accredited representative",
    publisher: "U.S. Department of Veterans Affairs",
    url: "https://www.va.gov/get-help-from-accredited-representative/",
    checked,
  },
  militaryOneSource: {
    name: "Contact Military OneSource",
    publisher: "Military OneSource",
    url: "https://www.militaryonesource.mil/contact-us/",
    checked,
  },
  ftcMilitaryRomance: {
    name: "Military consumers and romance scams",
    publisher: "Federal Trade Commission",
    url: "https://consumer.ftc.gov/consumer-alerts/2023/07/military-consumers-and-romance-scams",
    checked,
  },
  ftcImpostor: {
    name: "Is that person you met online really a military servicemember, or a scammer?",
    publisher: "Federal Trade Commission",
    url: "https://consumer.ftc.gov/consumer-alerts/2024/06/person-you-met-online-really-military-servicememberor-scammer",
    checked,
  },
  cidRomance: {
    name: "Army investigators warn public about romance scams",
    publisher: "U.S. Army",
    url: "https://www.army.mil/article/130861/army_investigators_warn_public_about_romance_scams",
    checked,
  },
  reportFraud: {
    name: "Report fraud",
    publisher: "Federal Trade Commission",
    url: "https://reportfraud.ftc.gov/",
    checked,
  },
  ic3: {
    name: "Internet Crime Complaint Center",
    publisher: "Federal Bureau of Investigation",
    url: "https://www.ic3.gov/",
    checked,
  },
  tricare: {
    name: "TRICARE",
    publisher: "Defense Health Agency",
    url: "https://www.tricare.mil",
    checked,
  },
  militaryPay: {
    name: "Military Compensation: retirement",
    publisher: "U.S. Department of Defense",
    url: "https://militarypay.defense.gov",
    checked,
  },
} as const satisfies Record<string, FamilySource>;

export type FamilySourceId = keyof typeof familySources;
