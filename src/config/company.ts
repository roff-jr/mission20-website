/**
 * Company facts. Every value stays a placeholder until MISSION 20 supplies
 * and verifies it. Do not fill these with plausible-looking guesses.
 */
import { placeholder, type Supplied } from "@/lib/placeholder";

export type CompanyInfo = {
  legalName: Supplied<string>;
  founders: Supplied<string>;
  address: Supplied<string>;
  phone: Supplied<string>;
  email: Supplied<string>;
  /** Business registration and any licensing. Education-only for the MVP. */
  licenseInformation: Supplied<string>;
  /** How MISSION 20 is paid. Disclosed on the About page. */
  compensationModel: Supplied<string>;
  /** Who a visitor speaks with when they ask for a specialist, and their background. */
  specialistBackground: Supplied<string>;
  /** How quickly the team replies to contact requests. */
  responseTime: Supplied<string>;
  /** How long contact requests are kept before deletion. */
  contactRetention: Supplied<string>;
  /**
   * How long a closed family assistance request is kept before deletion.
   * The database refuses anything under one day (purge_closed_family_cases).
   */
  familyCaseRetention: Supplied<string>;
  /** How long the short record of a closed family request is kept after it closes. */
  familyRecordRetention: Supplied<string>;
  /** Where the company is incorporated. The legal reviewer asked for it (14 DEC 2026). */
  incorporationJurisdiction: Supplied<string>;
  /**
   * How long Supabase keeps daily database backups, so how long a deleted
   * request can survive in one. Set from the plan, not supplied by MISSION 20.
   */
  backupRetention: Supplied<string>;
  /** How long Vercel and Supabase keep request and sign-in logs (IP address, time). */
  securityLogRetention: Supplied<string>;
  /** How long Resend keeps its record of each email the site sends. */
  emailLogRetention: Supplied<string>;
  /** How soon MISSION 20 answers a request to see, correct or delete personal data. */
  privacyResponseTime: Supplied<string>;
  /** Text only counsel can write. Each renders as a visible placeholder until supplied. */
  statePrivacyRights: Supplied<string>;
  liabilityTerms: Supplied<string>;
  governingLawTerms: Supplied<string>;
};

export const company: CompanyInfo = {
  legalName: placeholder("COMPANY LEGAL NAME"),
  founders: placeholder("FOUNDER NAME"),
  address: placeholder("COMPANY ADDRESS"),
  phone: placeholder("PHONE"),
  /** Supplied by MISSION 20 (14 DEC 2026). */
  email: "o20mission@outlook.com",
  licenseInformation: placeholder("LICENSE INFORMATION"),
  compensationModel: placeholder("HOW MISSION 20 IS PAID"),
  specialistBackground: placeholder("SPECIALIST BACKGROUND AND CREDENTIALS"),
  responseTime: placeholder("RESPONSE TIME"),
  contactRetention: placeholder("CONTACT DATA RETENTION PERIOD"),
  /** Supplied by MISSION 20 (14 DEC 2026). Enforced hourly by supabase/migrations/0004. */
  familyCaseRetention: "up to 3 days",
  /** Supplied by MISSION 20 (14 DEC 2026). Enforced hourly by supabase/migrations/0006. */
  familyRecordRetention: "30 days",
  incorporationJurisdiction: placeholder("JURISDICTION OF INCORPORATION"),
  /**
   * Supabase's Pro plan keeps daily backups for 7 days (supabase.com/docs/guides/platform/backups,
   * read 14 DEC 2026). Launch needs Pro (docs/family-portal.md). Change this if the plan changes
   * or Point-in-Time Recovery is turned on, which keeps more.
   */
  backupRetention: "7 days",
  securityLogRetention: placeholder("SECURITY LOG RETENTION PERIOD"),
  emailLogRetention: placeholder("EMAIL RECORD RETENTION PERIOD"),
  privacyResponseTime: placeholder("PRIVACY REQUEST RESPONSE TIME"),
  statePrivacyRights: placeholder("STATE PRIVACY RIGHTS, FROM COUNSEL"),
  liabilityTerms: placeholder("LIABILITY TERMS, FROM COUNSEL"),
  governingLawTerms: placeholder("GOVERNING LAW AND DISPUTES, FROM COUNSEL"),
};
