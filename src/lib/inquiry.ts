import { company } from "@/config/company";
import { emailAcknowledgment } from "@/copy/consultancy";

/** The link behind every "email us" button: a short draft the visitor can edit before sending. */
export function inquiryHref(subject: string): string {
  const body = `Hello MISSION 20,\n\nI would like to ask about the following matter. Please let me know the appropriate next steps.\n\n\n${emailAcknowledgment}\n\nThank you.`;
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
