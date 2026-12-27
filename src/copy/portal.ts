/**
 * Wording of the applicant portal that carries meaning: statuses, next steps,
 * notices, notifications, emails and the service member's authorization.
 * Short labels and headings live in the pages themselves.
 *
 * Plain sentences. Nothing here promises a result, a reply time or an
 * approval, and no email says more than that there is something to read.
 */
import { caseStatusLabel, isCaseStatus, type AuthorizationState, type CaseStatus } from "@/config/portal";
import type { DocumentRejectReason } from "@/config/portal";
import type { CopyReview } from "./review";

export const portalCopyReview: CopyReview = {
  deck: "Applicant portal and its emails",
  requiredRoles: ["legal", "community"],
  approvals: [],
};

export const statusCopy: Record<CaseStatus, { meaning: string; next: string }> = {
  submitted: {
    meaning: "We have your application.",
    next: "You don't need to do anything. Someone on our team will read your application and write to you here.",
  },
  "under-review": {
    meaning: "Someone on our team is reading your application.",
    next: "Look out for a message from us. If anything is missing we'll ask you for it there.",
  },
  "more-information-required": {
    meaning: "We can't go further until we hear from you.",
    next: "Read our latest message and reply with what you can. If you can't get hold of something, tell us that instead.",
  },
  "consultation-pending": {
    meaning: "The next step is a conversation between you and our team.",
    next: "We'll agree a time with you in your messages.",
  },
  "in-progress": {
    meaning: "We're working on the help we discussed with you.",
    next: "We'll write to you here when there's something to read or decide.",
  },
  completed: {
    meaning: "We've finished the help we discussed.",
    next: "You can still send us a message about this case if a question comes up.",
  },
  closed: {
    meaning: "This case is closed and doesn't take new messages.",
    next: "Everything in it stays here for you to read. If you need more help, start a new application.",
  },
};

/** Replaces a status's usual next step while the team is waiting for an answer. */
export const nextWhenAsked = "Answer the question below in your messages, and we can carry on.";

export const statusNote =
  "These are MISSION 20's own statuses. They don't tell you whether a military authority has received, reviewed or approved anything.";

/** Shown wherever someone applies for another person. */
export const applyingForSomeoneElse = {
  heading: "Applying for someone else",
  body: [
    "Sending this application doesn't give you or MISSION 20 access to that person's private military records.",
    "We can give you general information straight away. Before we handle their records or speak to a military authority for them, they need to agree in writing, or you need to show us the legal authority you hold.",
    "Only the service member can ask to retire. A husband, wife or relative can't do it for them.",
  ],
} as const;

export const acknowledgment = {
  self: "I understand that MISSION 20 is an independent consultancy, that this isn't an official military application, and that sending it doesn't start or change any military request.",
  other:
    "I understand that MISSION 20 is an independent consultancy, that this isn't an official military application, and that sending it doesn't give me or MISSION 20 access to the service member's private military records.",
} as const;

export const neverSend =
  "Leave out Social Security numbers, military ID numbers, passwords, and bank or card numbers. We never need them.";

/** Under the list of kinds of help, one of which is "Financial and Retirement Planning". */
export const financialNote =
  "Help with money questions is general information. We don't give investment advice, manage money or recommend investments.";

export const situationPrompts = [
  "Why are you looking for help with retirement?",
  "What is making it difficult right now?",
  "Have you already contacted a retirement office? What did they say?",
  "Is there anything important our team should know?",
  "What kind of help are you hoping for?",
] as const;

export const authorizationCopy: Record<AuthorizationState, { label: string; applicant: string; admin: string }> = {
  "not-needed": {
    label: "Not needed",
    applicant: "You're applying for yourself, so nobody else has to agree.",
    admin: "The applicant is the service member.",
  },
  none: {
    label: "Not on file",
    applicant:
      "Until the service member agrees in writing, we can give you general information only. We won't handle their records or speak to a military authority for them.",
    admin: "General information only. Don't ask for the service member's records or contact an authority for them.",
  },
  pending: {
    label: "Waiting for an answer",
    applicant:
      "We've emailed the service member a private link. Until they agree, we can give you general information only.",
    admin: "The service member has been asked and hasn't answered. General information only until they agree.",
  },
  confirmed: {
    label: "On file",
    applicant: "We can now talk with you about the service member's own records. They can withdraw this at any time.",
    admin: "You can discuss the service member's records with the applicant, within what was agreed.",
  },
  declined: {
    label: "Declined",
    applicant: "The service member said no. We can still give you general information.",
    admin: "The service member said no. General information only.",
  },
  withdrawn: {
    label: "Withdrawn",
    applicant:
      "The service member took back their authorization, and their own records have been removed from this case. We can still give you general information.",
    admin: "The service member withdrew. Their records were removed. General information only.",
  },
};

/** What the service member reads before answering. */
export const authorizePage = {
  agree: [
    "MISSION 20 may talk about your retirement and benefits questions with the person named above.",
    "They may share copies of your service and retirement papers with us, on this case only.",
    "MISSION 20 may help prepare questions or paperwork for you to review.",
  ],
  limits: [
    "It isn't a power of attorney. It doesn't let anyone retire you, sign for you or send a request to the military in your name.",
    "It doesn't give anyone a login to your accounts or access to your official records.",
    "You can take it back at any time with this same link. We then delete the copies of your records on this case.",
  ],
} as const;

export const uploadCopy = {
  accepted: "PDF, JPG, JPEG or PNG, up to 10 MB each and 20 pages for a PDF.",
  privacy:
    "Only you and the MISSION 20 team working on your case can open these. We make a clean copy of each file and delete the original.",
  covered: "I've covered any Social Security, military ID and account numbers in this document.",
  memberRecord:
    "The service member hasn't agreed to this yet, so please don't add their service, medical or pay records. Your own papers are fine.",
  notConnected: "Adding documents isn't switched on yet. You can still send your application and messages.",
} as const;

export const uploadErrors = {
  label: "Say what the document is, in 80 characters or fewer and without any ID numbers.",
  file: "Choose a file.",
  covered: "Tick the box once ID and account numbers are covered.",
  "not-supported": "That file type isn't accepted. Use a PDF, JPG, JPEG or PNG.",
  "too-large": "That file is over 10 MB. Try a smaller scan or photo.",
  "too-many-documents": "This case has as many documents as it can hold. Delete one you no longer need first.",
  "too-many-uploads": "You've added a lot of documents today. Please try again tomorrow.",
  "case-closed": "This case is closed, so nothing more can be added.",
  "authorization-required": uploadCopy.memberRecord,
  "not-allowed": "We couldn't find that case on your account.",
  unavailable: uploadCopy.notConnected,
  failed: "The upload didn't go through. Please try again.",
} as const;
export type UploadError = keyof typeof uploadErrors;

export const rejectReasons: Record<DocumentRejectReason, string> = {
  "not-supported": "This isn't a PDF, JPG or PNG inside, whatever its name says. Please save it as one of those.",
  "too-large": "This is too large to check. Try a smaller scan or photo.",
  "too-many-pages": "This PDF has more than 20 pages. Send only the pages that matter.",
  password: "This PDF is locked with a password. Save a copy without one.",
  unreadable: "We couldn't open this file. Try taking a new photo or scan.",
  interrupted: "The upload stopped before it finished. Please add it again.",
};

/** Codes the database raises, in words. Anything else gets `failed`. */
export const actionErrors: Record<string, string> = {
  "message-length": "Write a message of up to 4,000 characters.",
  "has-identifier": "This looks like it has a Social Security, card or account number in it. Please take that out.",
  "check-failed": "Something here is too long, or looks like a Social Security, card or account number.",
  "case-closed": "This case is closed, so it doesn't take new messages.",
  "too-many-messages": "That's a lot of messages in an hour. Please wait a little and try again.",
  "too-many-applications": "You've reached the limit for new applications. Write to us on a case you already have.",
  "same-status": "The case already has that status.",
  "not-required": "This case doesn't need that.",
  "email-invalid": "Check the email address.",
  "email-is-applicant": "That's the applicant's own address. It has to go to the service member.",
  "too-many-requests": "The service member has been asked three times this week. Please wait before asking again.",
  "unknown-assignee": "That person isn't on the team.",
  "not-allowed": "Your role doesn't allow that.",
  "reason-required": "Give a short reason, 3 to 100 characters.",
  "not-found": "We couldn't find that, or you no longer have access to it.",
  failed: "That didn't work. Please try again.",
};

// Notifications ---------------------------------------------------------------------------------

export type NotificationFacts = { audience: string; kind: string; reference: string | null; detail: string | null };

const statusName = (s: string | null) => (isCaseStatus(s) ? caseStatusLabel[s] : (s ?? ""));

export function notificationText({ audience, kind, reference, detail }: NotificationFacts): string {
  if (audience === "admin") {
    switch (kind) {
      case "new-applicant":
        return `${detail ?? "Someone"} opened an account`;
      case "new-application":
        return `${detail ?? "Someone"} submitted an application, case ${reference}`;
      case "message":
        return `${detail ?? "The applicant"} sent a message on case ${reference}`;
      case "reply":
        return `${detail ?? "The applicant"} replied on case ${reference}`;
      case "document":
        return `New document on case ${reference}: ${detail}`;
      case "authorization":
        return `The service member ${detail === "confirmed" ? "agreed" : detail === "declined" ? "declined" : "withdrew"} on case ${reference}`;
      case "assigned":
        return `Case ${reference} was assigned to you`;
    }
  }
  switch (kind) {
    case "account-created":
      return `Your account is open. Your account number is ${detail}`;
    case "application-submitted":
      return `We received your application. Your case number is ${reference}`;
    case "message":
      return `New message from our team about case ${reference}`;
    case "information-request":
      return `We need something from you for case ${reference}`;
    case "status":
      return `Case ${reference} is now ${statusName(detail)}`;
    case "document-removed":
      return `We removed a document from case ${reference}: ${detail}`;
    case "authorization":
      return detail === "confirmed"
        ? `The authorization for case ${reference} is on file`
        : `The service member ${detail === "declined" ? "declined" : "withdrew"} the authorization on case ${reference}`;
  }
  return reference ? `Something changed on case ${reference}` : "Something changed on your account";
}

/** "Latest update" on a case. */
export function latestUpdate(kind: string, status: string): string {
  switch (kind) {
    case "status":
      return `Status changed to ${statusName(status)}`;
    case "admin-message":
      return "Our team sent a message";
    case "applicant-message":
      return "The applicant sent a message";
    case "information-request":
      return "Our team asked for more information";
    case "document":
      return "A document was added";
    case "authorization":
      return "The service member's authorization changed";
    case "assigned":
      return "The case was assigned";
    case "next-steps":
      return "Next steps were updated";
    default:
      return "Application received";
  }
}

// Emails -------------------------------------------------------------------------------------------

export const emailFooter =
  "MISSION 20 is an independent consultancy. It isn't part of the Department of Defense, any branch of the Armed Forces or any government agency. We'll never ask for your password, Social Security number or bank details.";

type EmailText = { subject: string; text: string };

export const emails = {
  confirmEmail: (url: string): EmailText => ({
    subject: "Confirm your email for MISSION 20",
    text: `Someone, we hope you, used this address to open a MISSION 20 account.\n\nTo finish, open this link and press Confirm:\n${url}\n\nThe link works once. If it has expired, the page will offer you a new one. If this wasn't you, ignore this email and the account stays closed.`,
  }),
  alreadyRegistered: (signIn: string, forgot: string): EmailText => ({
    subject: "You already have a MISSION 20 account",
    text: `Someone tried to open a MISSION 20 account with this address, but you already have one.\n\nSign in: ${signIn}\nForgot your password: ${forgot}\n\nIf this wasn't you, there's nothing you need to do.`,
  }),
  resetPassword: (url: string): EmailText => ({
    subject: "Set a new MISSION 20 password",
    text: `We were asked to reset the password on your MISSION 20 account.\n\nChoose a new one here:\n${url}\n\nThe link works once. If you didn't ask for it, ignore this email and your password stays the same.`,
  }),
  accountCreated: (accountNumber: string, url: string): EmailText => ({
    subject: "Your MISSION 20 account is open",
    text: `Your email is confirmed and your account is open.\n\nYour account number is ${accountNumber}.\n\nYou can start an application from your dashboard:\n${url}`,
  }),
  applicationReceived: (reference: string, url: string): EmailText => ({
    subject: `We received your application: ${reference}`,
    text: `We received your application. Your case number is ${reference}.\n\nSomeone on our team will read it and write to you in your Case Center:\n${url}\n\nThis isn't an official military application, and sending it doesn't start or change any military request.`,
  }),
  message: (reference: string, url: string): EmailText => ({
    subject: `New message about case ${reference}`,
    text: `You have a new message from MISSION 20 about case ${reference}.\n\nSign in to read it and reply:\n${url}\n\nPlease don't reply to this email. We keep case messages in the portal so they stay private.`,
  }),
  informationRequest: (reference: string, url: string): EmailText => ({
    subject: `We need something from you: ${reference}`,
    text: `We've asked you for more information about case ${reference}.\n\nSign in to see what we need:\n${url}\n\nPlease don't send it by email. Use the portal, where only you and our team can see it.`,
  }),
  status: (reference: string, status: string, url: string): EmailText => ({
    subject: `Case ${reference} is now ${statusName(status)}`,
    text: `The status of case ${reference} changed to ${statusName(status)}.\n\nSign in to see what happens next:\n${url}\n\n${statusNote}`,
  }),
  authorizationRequest: (applicant: string, url: string): EmailText => ({
    subject: "Someone asked MISSION 20 for help on your behalf",
    text: `${applicant} asked MISSION 20 for help with questions about your military retirement or benefits.\n\nWe can give them general information without you. Before we look at any of your records, or speak to anyone for you, we need you to agree.\n\nRead what you'd be agreeing to, and say yes or no:\n${url}\n\nThe link lasts 14 days. If you don't answer, we take that as a no.`,
  }),
  adminNewApplication: (reference: string, url: string): EmailText => ({
    subject: `New application: ${reference}`,
    text: `A new application came in. Its case number is ${reference}.\n\nOpen it:\n${url}`,
  }),
  adminMessage: (reference: string, url: string): EmailText => ({
    subject: `New message on case ${reference}`,
    text: `The applicant wrote on case ${reference}.\n\nRead it and reply:\n${url}`,
  }),
} as const;
