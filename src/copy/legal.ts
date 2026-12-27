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
      heading: "Applications in the portal",
      body: [
        "An application sent through the applicant portal is a request for MISSION 20's help. It is not an official military application, and sending it does not start or change any military request.",
        "The statuses shown on a case are MISSION 20's own. They do not show whether a military authority has received, reviewed or approved anything.",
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
        "You can write to us by email, or open an account in the applicant portal and apply there. What you put in the portal can be read by you and by the MISSION 20 team, and by no other applicant.",
        "Do not send Social Security numbers, military identification numbers, passwords or bank details in any form. By email, also leave out medical records and service documents: add those to your case in the portal, with the numbers covered.",
        "We do not sell what you tell us, and there is no advertising or analytics tracking on this website.",
      ],
    },
    {
      heading: "If you email us",
      body: [
        "The email link on this website opens a message to {email} in your own email program. It is handled by your email provider and received by the MISSION 20 team.",
        "An email usually contains your name, your address and a brief description of the help you are looking for.",
      ],
    },
    {
      heading: "If you open an account",
      body: [
        "We keep your name, email address, phone number and country, and when the account was opened. Your password is stored in scrambled form by our sign-in provider. We cannot read it.",
        "For each application we keep your answers: who you are applying for, the service member's name, branch, country of service, service and retirement status, years of service, rank if you gave it, the kind of help you asked for, and what you wrote about the situation.",
        "On each case we keep the messages in both directions, the documents you add, its status history, and notes our team makes for its own use. We also keep a log of who on our team opened or changed what.",
        "When you add a document we make a clean copy of it and delete the original file.",
      ],
    },
    {
      heading: "When you apply for someone else",
      body: [
        "Tell us only what you are entitled to share. Sending an application does not give you or MISSION 20 access to that person's private military records.",
        "Until the service member agrees in writing, or you show us legal authority to act for them, we give general information only. We do not take in their records or contact a military authority for them.",
        "We may email the service member a private link that names you and asks whether they agree. They can say no, and they can take back a yes at any time. The copies of their records on the case are then deleted.",
      ],
    },
    {
      heading: "Who can see it",
      body: [
        "You, MISSION 20's administrators, and the member of our team your case is assigned to. If we suggest an independent attorney, we pass on your details only after you agree.",
        "Three companies process the information for us: Supabase holds the accounts, database and documents, Vercel runs the website, and Resend sends our emails. Notification emails give a case number and a link. They do not repeat what was written.",
        "The website host also processes standard technical information, such as browser and request data, to deliver and protect the site.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "Applications, messages and case records are kept until you ask us to delete them, so that you and our team can go back to them. They are not deleted on a schedule.",
        "A document you delete from your case is removed from our storage as well.",
      ],
    },
    {
      heading: "Cookies",
      body: [
        "Signing in to the portal sets cookies that keep you signed in. The rest of the website does not need any.",
      ],
    },
    {
      heading: "Your choices",
      body: [
        "You can correct your name, phone number and country in the portal. Write to {email} to ask for a copy of what we hold, to correct something else, or to have your account and everything in it deleted, subject to applicable legal and recordkeeping obligations.",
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
      heading: "Your portal account",
      body: [
        "One account is for one person. Give your real name and an email address you control, keep your password to yourself, and tell us if you think someone else has used your account.",
        "Sending an application asks MISSION 20 for help. It does not create an attorney-client relationship, and it does not oblige either of us to go further. We agree what we will do, and any cost, before that work begins.",
        "We may close an account that is used to send harmful files, to impersonate someone or to get at another person's information.",
      ],
    },
    {
      heading: "Applying for someone else",
      body: [
        "You may ask for general information on behalf of a service member. You may not sign for them, submit military requests in their name or share their records without their agreement or legal authority of your own.",
        "Only the service member can ask to retire. A spouse or relative cannot do it for them.",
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
        "Do not send sensitive identifiers, credentials, medical records or military documents by email. If your case needs documents, add them in the portal and cover any Social Security, military ID and account numbers first.",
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
