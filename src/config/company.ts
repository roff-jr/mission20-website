/**
 * Company facts. Only facts explicitly supplied and verified by MISSION 20
 * are filled in. Do not invent a founder, address, phone number or credential.
 */
import { placeholder, type Supplied } from "@/lib/placeholder";

export type CompanyInfo = {
  legalName: Supplied<string>;
  founders: Supplied<string>;
  address: Supplied<string>;
  phone: Supplied<string>;
  email: string;
  licenseInformation: Supplied<string>;
  compensationModel: Supplied<string>;
  specialistBackground: Supplied<string>;
  responseTime: Supplied<string>;
  /** How long emails to MISSION 20 are kept. */
  contactRetention: Supplied<string>;
  /** Where the company is incorporated. The legal reviewer asked for it (14 DEC 2026). */
  incorporationJurisdiction: Supplied<string>;
  /** How soon MISSION 20 answers a request to see, correct or delete personal data. */
  privacyResponseTime: Supplied<string>;
  /** How long a deleted record can survive in a database backup. Set by the Supabase plan. */
  backupRetention: Supplied<string>;
  /** Text only a lawyer can write. Each shows as a visible blank until supplied. */
  statePrivacyRights: Supplied<string>;
  liabilityTerms: Supplied<string>;
  governingLawTerms: Supplied<string>;
};

export const company: CompanyInfo = {
  legalName: placeholder("COMPANY LEGAL NAME"),
  founders: placeholder("FOUNDER NAME"),
  address: placeholder("COMPANY ADDRESS"),
  phone: placeholder("PHONE"),
  email: "o20mission@outlook.com",
  licenseInformation: placeholder("BUSINESS REGISTRATION AND LICENSING DETAILS"),
  compensationModel: placeholder("HOW MISSION 20 IS PAID"),
  specialistBackground:
    "Initial inquiries are reviewed by the MISSION 20 consultancy team. Legal advice and representation, when needed, are handled by an independent appropriately licensed attorney under a separate engagement.",
  responseTime: placeholder("RESPONSE TIME"),
  contactRetention: placeholder("CONTACT DATA RETENTION PERIOD"),
  incorporationJurisdiction: placeholder("JURISDICTION OF INCORPORATION"),
  privacyResponseTime: placeholder("PRIVACY REQUEST RESPONSE TIME"),
  /**
   * Supabase's Pro plan keeps daily backups for 7 days (supabase.com/docs/guides/platform/backups,
   * read 14 DEC 2026). The free plan keeps none, and launch needs Pro. Change this if the plan
   * changes or Point-in-Time Recovery is turned on.
   */
  backupRetention: "7 days",
  statePrivacyRights: placeholder("STATE PRIVACY RIGHTS, FROM COUNSEL"),
  liabilityTerms: placeholder("LIABILITY TERMS, FROM COUNSEL"),
  governingLawTerms: placeholder("GOVERNING LAW AND DISPUTES, FROM COUNSEL"),
};
