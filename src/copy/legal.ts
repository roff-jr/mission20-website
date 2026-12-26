import type { CopyReview } from "./review";

/**
 * These are plain-language drafts, not legal advice or final legal documents.
 * Qualified counsel must review and approve them before production launch.
 */
export const legalCopyReview: CopyReview = {
  deck: "Legal documents",
  // The lawyer's own approval is `counsel`, below.
  requiredRoles: ["community"],
  approvals: [],
};

export const counsel: { approvedBy: string | null; date: string | null } = { approvedBy: null, date: null };

export type LegalSection = { heading: string; body: readonly string[] };

export const legalDraftNotice = "Draft for legal review. This text has not yet been approved by counsel.";

export const legalCopy: Record<"disclosures" | "privacy" | "terms" | "accessibility", readonly LegalSection[]> = {
  disclosures: [
    {
      heading: "What MISSION 20 is",
      body: [
        "MISSION 20 is an independent military retirement and legal assistance consultancy. It helps service members and their families understand general administrative procedures and identify potential next steps.",
        "MISSION 20 is not a law firm, military authority or government agency. It does not make military decisions, submit requests as though it were a military authority, or guarantee leave, retirement, medical separation or benefits approvals.",
      ],
    },
    {
      heading: "Attorney coordination",
      body: [
        "When a matter requires legal advice or representation, MISSION 20 may coordinate an introduction to an independent attorney who is appropriately licensed for the relevant jurisdiction.",
        "Any attorney-client relationship is formed directly between the client and the attorney under a separate engagement agreement. The attorney independently decides whether to accept a matter and what services can be provided.",
      ],
    },
    {
      heading: "Independence",
      body: [
        "MISSION 20 is not affiliated with, endorsed by or acting for the U.S. Department of Defense, the Department of Veterans Affairs, any branch of the U.S. Armed Forces or any government agency.",
        "Military leave, retirement, medical separation and benefits decisions remain with the appropriate official military authorities and are subject to applicable rules and approval processes.",
      ],
    },
    {
      heading: "Outcomes are not promised",
      body: [
        "Information on this website is general in nature. Individual circumstances differ, rules may change and no particular administrative, legal or military outcome is promised.",
      ],
    },
    {
      heading: "Contact",
      body: ["Email: {email}."],
    },
  ],
  privacy: [
    {
      heading: "The short version",
      body: [
        "The initial contact option on this website opens an email addressed to {email}. The information you choose to send is handled by your email provider and received by the MISSION 20 team.",
        "Do not include Social Security numbers, military identification numbers, passwords, account credentials, medical records or sensitive service documents in an initial inquiry.",
        "Before any additional information is collected, MISSION 20 should explain why it is needed and the appropriate method for sharing it.",
      ],
    },
    {
      heading: "What may be included in an inquiry",
      body: [
        "An initial email may contain your name, email address and a brief description of the general assistance you are seeking. Please avoid sensitive personal, financial, military or medical details.",
        "The website host may process standard technical information, such as browser and request data, to deliver and protect the site.",
      ],
    },
    {
      heading: "How information is used",
      body: [
        "Information received in an inquiry is used to review and respond to the request, explain possible next steps and, where appropriate, coordinate a referral to an independent attorney.",
        "MISSION 20 should not request or retain sensitive documents unless there is a defined need and an appropriate secure process.",
      ],
    },
    {
      heading: "Your choices",
      body: [
        "You may contact MISSION 20 at {email} with a question about information you have sent or to request that it be corrected or deleted, subject to applicable legal and recordkeeping obligations.",
      ],
    },
    { heading: "Contact", body: ["Email: {email}."] },
  ],
  terms: [
    {
      heading: "Using this website",
      body: [
        "This website provides general information about MISSION 20 and its consultancy services. It is not a substitute for advice from a qualified attorney or for instructions from the appropriate military authority.",
        "You are responsible for confirming current requirements and submitting any official request through the correct military channels.",
      ],
    },
    {
      heading: "No authority over military decisions",
      body: [
        "MISSION 20 cannot approve or direct military leave, retirement, medical separation or benefits decisions. It does not bypass command, alter official records or guarantee an outcome.",
      ],
    },
    {
      heading: "Legal services",
      body: [
        "MISSION 20 is not a law firm. Legal advice or representation, when available, is provided by an independent attorney under a separate attorney-client engagement.",
      ],
    },
    {
      heading: "Sensitive information",
      body: [
        "Do not send sensitive identifiers, credentials, medical records or military documents in an initial email. Wait for instructions about whether further information is needed and how it can be shared securely.",
      ],
    },
    { heading: "Contact", body: ["Email: {email}."] },
  ],
  accessibility: [
    {
      heading: "Our goal",
      body: [
        "MISSION 20 aims to make its website usable with a keyboard, screen reader, zoom and reduced-motion settings.",
      ],
    },
    {
      heading: "Report an accessibility issue",
      body: [
        "If something on the website does not work for you, email {email} and describe the page and the issue you encountered.",
      ],
    },
  ],
};
