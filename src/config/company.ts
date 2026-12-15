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
  email: Supplied<string>;
  licenseInformation: Supplied<string>;
  compensationModel: Supplied<string>;
  specialistBackground: Supplied<string>;
  responseTime: Supplied<string>;
  contactRetention: Supplied<string>;
};

export const company: CompanyInfo = {
  legalName: placeholder("COMPANY LEGAL NAME"),
  founders: placeholder("FOUNDER NAME"),
  address: placeholder("COMPANY ADDRESS"),
  phone: placeholder("PHONE"),
  email: "o20mission@outlook.com",
  licenseInformation: placeholder("BUSINESS REGISTRATION AND LICENSING DETAILS"),
  compensationModel: placeholder("HOW MISSION 20 IS PAID"),
  specialistBackground: "Initial inquiries are reviewed by the MISSION 20 consultancy team. Legal advice and representation, when needed, are handled by an independent appropriately licensed attorney under a separate engagement.",
  responseTime: placeholder("RESPONSE TIME"),
  contactRetention: placeholder("CONTACT DATA RETENTION PERIOD"),
};
