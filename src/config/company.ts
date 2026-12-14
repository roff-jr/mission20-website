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
};
