import type { CopyReview } from "./review";

/**
 * Expert review of the consultancy's own pages. The wording itself lives in
 * src/app/(site)/page.tsx, src/app/(site)/about/page.tsx and src/app/(site)/contact/page.tsx, with
 * the header, footer and independence statement (src/config/business.ts).
 * An approval covers the wording as it stood on its date: change the wording
 * and the approval has to be asked for again.
 */
export const consultancyCopyReview: CopyReview = {
  deck: "Homepage, About and Contact",
  requiredRoles: ["benefits", "legal", "community"],
  approvals: [],
};

/** Shown in the homepage's services and closing sections, on the Contact page and in the footer. */
export const emailNotice =
  "An email to MISSION 20 is not an official military application, and it does not create an attorney-client relationship.";

/** Already typed in the email a button opens, where the sender can read it before sending. */
export const emailAcknowledgment =
  "I understand that this email is not an official military application and does not create an attorney-client relationship.";
