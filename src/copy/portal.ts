import { caseLimits } from "@/config/family-cases";
import { familyService } from "@/config/family";
import type { CopyReview } from "./review";

/** How long a closed request lasts, in words: "within 3 days". */
const retentionWindow = `within ${caseLimits.closedRetentionHours / 24} days`;

/**
 * Family portal and staff console copy.
 *
 * Standing rules, on top of the family deck's (src/copy/family.ts):
 * - Statuses are MISSION 20's own steps. Say so wherever one is shown, and
 *   never let one read like a military decision.
 * - The service member's agreement, confirmed by email, is a reasonable check
 *   that they want our help. It isn't proof of identity or legal authority,
 *   and staff copy says so.
 * - Emails carry no case details: no summary, no category, no status. They
 *   say there's something to read and link to the portal. The one exception
 *   is closing: a closed request is deleted within days, so the family has
 *   to know to read it in time.
 * - Nothing here asks for, or invites, identifiers, medical records, unit
 *   names, locations or deployment dates.
 */
export const portalCopyReview: CopyReview = {
  deck: "Family portal and staff console",
  requiredRoles: ["benefits", "legal", "community"],
  approvals: [],
};

export const portalCopy = {
  notConnected: {
    heading: "The family portal isn't open yet",
    body: "Requests can't be made here until the portal is connected. Until then, write to us through the contact form and choose “Family member” when it asks about your connection to service.",
    cta: "Write to us",
  },
  statusNote:
    "These steps are MISSION 20's own. They show where your request is in our review, not what any command, personnel office or agency has decided.",
  signedInAs: "Signed in as",
  signOut: "Sign out",
  loading: "Loading your requests…",
  backToRequests: "All your requests",
  free: `Free. We reply ${familyService.responseTime}.`,
} as const;

export const signInCopy = {
  lead: "We email you a one-time code. There's no password, and the account holds your email address and nothing else.",
  emailLabel: "Email address",
  emailHelp:
    "We send the code here, and we write here when your request has an update. Those emails never include what your request is about.",
  send: "Email me a code",
  sending: "Sending",
  codeHeading: "Check your email",
  codeSent: (email: string) =>
    `We sent a six-digit code to ${email}. It works once. If it doesn't arrive within a few minutes, check your spam folder.`,
  codeLabel: "Code from the email",
  codeHelp: "Six digits. You can also open the link in the email instead.",
  verify: "Sign in",
  verifying: "Signing in",
  differentEmail: "Use a different email address",
  resend: "Send a new code",
  errors: {
    email: "Enter an email address like name@example.com.",
    code: "Enter the six digits from the email.",
    wrongCode: "That code didn't work. Check it against the most recent email, or ask for a new one.",
    tooSoon: "We've just sent a code. Wait a minute before asking for another.",
    failed: "We couldn't send the email just now. Try again in a few minutes.",
    link: "That sign-in link didn't work. It may have expired or been used already. Ask for a new code below.",
  },
} as const;

export const intakeCopy = {
  lead: `Tell us what's happening and someone at MISSION 20 will explain the procedure, who decides and what to prepare. It's free, and we reply ${familyService.responseTime}.`,
  scam: {
    legend: "Has anyone asked you for money to arrange leave, travel, release papers or a call with a service member?",
    yes: "Yes",
    no: "No",
    stopHeading: "Stop before you pay anything",
    stopBody:
      "Commanders grant emergency leave, and no fee buys it. Nobody sells release papers, leave forms or permission to call. If someone has asked you for money for any of these, it's very likely a scam, even if they used a real unit, rank or name.",
    report: "Report it to the Federal Trade Commission and to the FBI's Internet Crime Complaint Center:",
    learn: "How these scams work",
    carryOn: "I've read this. Continue with my request",
    carryOnNote: "We'll never ask you for money, and nobody at MISSION 20 can arrange leave or a release.",
  },
  aboutHeading: "About you",
  name: "Your name",
  nameHelp: "So we know what to call you. A first name is enough.",
  relationship: "Your connection to the service member",
  needHeading: "What you need",
  category: "What do you need help with?",
  branch: "Branch of service",
  branchHelp: "If you aren't sure, choose “Not sure”. We don't need the unit.",
  summary: "What's happening",
  summaryHelp:
    "A few sentences on the situation and what you'd like to understand. Leave out Social Security and ID numbers, medical details, the unit's name or location and any deployment dates. We don't need them, and we'll ask if anything else is missing.",
  consentHeading: "The service member's agreement",
  consentBody:
    "Retirement and separation are the service member's own decisions. We email them a link to confirm they want our help, and we don't work on this part of your request unless they do. They'll see your name, your connection to them, the email address you signed in with and what you wrote above. If they agree, you'll both see every message on this request, and they can withdraw their agreement at any time.",
  memberEmail: "Service member's email address",
  memberEmailHelp: `Use an address only they read, not a shared family account. The link lasts ${caseLimits.consentDays} days. If they say no, or don't answer, we can still give you general information.`,
  ackHeading: "Before you send",
  acks: {
    notOfficial:
      "I understand this isn't an official military application or request, and it doesn't start any military process.",
    notLegal:
      "I understand MISSION 20 gives general information and administrative help, not legal advice, doesn't represent me or anyone else, and that sending this request doesn't create an attorney-client relationship.",
    noIdentifiers:
      "I haven't included Social Security numbers, military ID numbers, passwords, account details, medical records or anything about where a unit is or what it's doing.",
  },
  /** Supplied by the legal reviewer's preliminary findings (14 DEC 2026), word for word. Shown above the button. */
  submitNote:
    "By submitting this request, I understand that MISSION 20 is an independent educational service. This request is not an official military application, does not initiate any military procedure and does not guarantee any military decision or outcome.",
  submit: "Send request",
  sending: "Sending",
  errors: {
    name: "Enter a name, up to 80 characters.",
    relationship: "Choose your connection to the service member.",
    category: "Choose what you need help with.",
    branch: "Choose a branch, or “Not sure”.",
    summary: `Write at least ${caseLimits.summaryMin} characters, and no more than ${caseLimits.summaryMax}.`,
    sensitive:
      "This looks like it includes a Social Security or account number. Take it out; we don't need it and can't accept it.",
    memberEmail: "Enter the service member's email address.",
    memberEmailIsYours:
      "That's the address you signed in with. We need one that only the service member reads, so the agreement comes from them.",
    acks: "Tick each statement to confirm you've read it.",
    scam: "Answer the question about payment first.",
    tooMany: `You've reached the limit of ${caseLimits.casesPerDay} new requests a day, or ${caseLimits.openCases} open at once. Add to an existing request instead, or try again tomorrow.`,
    failed: "We couldn't save your request just now. Nothing was sent. Try again in a few minutes.",
  },
} as const;

export const createdCopy = {
  heading: "Request received",
  body: (reference: string) =>
    `Your reference is ${reference}. A person will read your request and reply ${familyService.responseTime}. We'll email you when there's something to read here.`,
  consentSent: "We've emailed the service member a link to confirm.",
  consentNotSent:
    "We couldn't email the service member just now. We'll send the link again, and you don't need to do anything.",
} as const;

export const casesCopy = {
  empty: "You haven't made a request yet.",
  newCta: "Start a request",
  reference: "Reference",
  category: "Help with",
  status: "Status",
  updated: "Last updated",
  memberNote: "Requests a family member made about you, and that you confirmed, appear here too.",
  withdrawn:
    "You've withdrawn your agreement. That request no longer appears here, and MISSION 20 won't help with your retirement or separation on it. The person who asked can see that you withdrew.",
  limit: `Up to ${caseLimits.openCases} requests can be open at once.`,
} as const;

export const caseCopy = {
  statusHeading: "Where this request stands",
  detailsHeading: "Your request",
  historyHeading: "History",
  messagesHeading: "Messages",
  noMessages: "No messages yet.",
  messageLabel: "Write a message",
  messageHelp:
    "Our replies appear here, and we email you when there's a new one. The email won't include the message. Leave out identifiers, medical details and anything about where a unit is.",
  send: "Send message",
  sending: "Sending",
  closed: "This request is closed and can't take new messages.",
  deletionDue: "Deleted by",
  authors: { you: "You", staff: "MISSION 20", member: "Service member", applicant: "Family member" },
  labels: {
    reference: "Reference",
    category: "Help with",
    branch: "Branch",
    relationship: "Connection",
    opened: "Opened",
    consent: "Service member's agreement",
  },
  consentNotes: {
    pending:
      "We've emailed the service member a link to confirm. Until they do, we can answer general questions but can't help with their retirement or separation itself.",
    declined:
      "The service member didn't agree. We can give you general information, and nothing more on their retirement or separation.",
    expired:
      "The service member didn't answer before the link expired. Send us a message if you'd like us to try again.",
    withdrawn:
      "The service member withdrew their agreement. We can still give you general information, and nothing more on their retirement or separation.",
  },
  withdraw: {
    heading: "Your agreement",
    body: "You agreed to MISSION 20 helping with this request about your service. You can withdraw that at any time. If you do, the request leaves your portal page, the person who asked will see that you withdrew, and we'll stop helping with your retirement or separation. Messages already sent stay on their request.",
    confirm: "I want to withdraw my agreement",
    submit: "Withdraw my agreement",
    submitting: "Withdrawing",
    errors: {
      confirm: "Tick the box to confirm you want to withdraw.",
      failed: "We couldn't save that just now. Try again in a few minutes.",
    },
  },
  events: {
    opened: "Request received",
    status: (label: string) => `Moved to ${label.toLowerCase()}`,
    consent: {
      pending: "Confirmation link sent to the service member",
      confirmed: "Service member agreed",
      declined: "Service member didn't agree",
      expired: "Confirmation link expired",
      withdrawn: "Service member withdrew their agreement",
    },
  },
  errors: {
    body: `Write a message of up to ${caseLimits.messageMax} characters.`,
    sensitive: intakeCopy.errors.sensitive,
    closed: "This request is closed, so it can't take new messages.",
    tooMany: "You've sent a lot of messages today. Try again tomorrow, or wait for our reply.",
    failed: "We couldn't send your message just now. Try again in a few minutes.",
  },
} as const;

const mb = caseLimits.documentBytes / 1024 / 1024;
const documentReasons = {
  "not-supported": "This isn't a PDF, JPG or PNG.",
  "too-large": `This file is over ${mb} MB.`,
  "too-many-pages": `This PDF has more than ${caseLimits.documentPages} pages.`,
  password: "This PDF is password-protected. Save a copy without a password and add that.",
  unreadable: "We couldn't read this file.",
  interrupted: "This upload was interrupted. Add it again.",
} as const;
const documentsNotAllowed = {
  closed: "This request is closed, so no more documents can be added.",
  full: `This request already has ${caseLimits.documentsPerCase} documents. Delete one to add another.`,
  consent: "Documents about the service member's retirement or separation can be added once they agree.",
} as const;

/** Documents on a request (F3). Families add them; staff open or remove them. */
export const documentsCopy = {
  heading: "Documents",
  counter: (n: number) => `${n} of ${caseLimits.documentsPerCase}`,
  intro: "Add a paper when we ask for one, or when it's what your question is about.",
  empty: "No documents on this request.",
  formHeading: "Add a document",
  labelField: "What is it?",
  labelHelp: "A few words, such as Letter from the personnel office. No names or numbers.",
  fileField: "File",
  fileHelp: `PDF, JPG or PNG, up to ${mb} MB`,
  covered: "I've covered or removed Social Security and ID numbers, account numbers and medical details.",
  submit: "Add document",
  uploading: "Uploading",
  checking: "Checking",
  added: (label: string) => `Added “${label}”. MISSION 20 can open it now.`,
  howToHeading: "How to cover them",
  howTo: [
    "Photo or scan: cover each number with paper before you take the picture.",
    "PDF: print it, cover the numbers, then scan or photograph the page.",
    "Look at it before you add it. If you can still read a number, cover it again.",
  ],
  status: { waiting: "Checking…", checking: "Checking…", ready: "Ready" },
  reasons: documentReasons,
  notAllowed: documentsNotAllowed,
  /** Answers to beginDocumentAction's error codes, plus the browser's own checks. */
  errors: {
    covered: "Tick the box to confirm the numbers are covered.",
    "not-allowed": "You can't add documents to this request.",
    "case-closed": documentsNotAllowed.closed,
    "consent-required": documentsNotAllowed.consent,
    "too-many-documents": documentsNotAllowed.full,
    "too-many-uploads": `You've added ${caseLimits.documentUploadsPerDay} documents today. Try again tomorrow.`,
    "not-supported": documentReasons["not-supported"],
    "too-large": documentReasons["too-large"],
    label: `Say what it is in up to ${caseLimits.documentLabelMax} characters, without ID or account numbers.`,
    unavailable: "Adding documents isn't switched on yet. Send us a message instead.",
    failed: "We couldn't add this document just now. Try again in a few minutes.",
    file: "Choose a file to add.",
  },
  addedOn: "Added",
  pages: (n: number) => (n === 1 ? "1 page" : `${n} pages`),
  open: "Open",
  openLabel: (label: string) => `Open “${label}”`,
  delete: "Delete",
  deleteLabel: (label: string) => `Delete “${label}”`,
  deleteConfirm: (label: string) => `Delete “${label}”? This can't be undone.`,
  keep: "Keep it",
  deleting: "Deleting",
  deleteFailed: "We couldn't delete this document just now. Try again in a few minutes.",
  gone: "That document is no longer here. It may have been deleted, or its request has closed.",
  who: { you: "You", applicant: "Family member", member: "Service member", staff: "MISSION 20" },
  history: {
    added: (who: string, label: string) => `${who} added “${label}”`,
    opened: (who: string, label: string) => `${who} opened “${label}”`,
    deleted: (who: string, label: string) => `${who} deleted “${label}”`,
    removed: (label: string) => `MISSION 20 removed “${label}”`,
  },
} as const;

export const consentPageCopy = {
  heading: "Confirm a request for help",
  intro: (name: string, relationship: string, category: string) =>
    `${name} (${relationship.toLowerCase()}) asked MISSION 20 for help with ${category.toLowerCase()}. It's about your service, so we won't work on it unless you agree.`,
  requestedBy: "They signed in as",
  requestedByHelp: "The name and connection are what they typed. The email address is the one they signed in with.",
  requestHeading: "What they wrote",
  whatHappens: [
    "If you agree, we'll explain the procedures to you both and help your family work out what paperwork the office will ask for.",
    "We won't contact your command, submit anything or act for you. Decisions stay with you and the military.",
    "You'll see the request and its messages on your own portal page, and you can write to us there. They'll see your messages too. Staff notes stay with MISSION 20.",
    "You can withdraw your agreement at any time from that page. If you do, the request leaves your page, they'll see that you withdrew, and we'll stop helping with your retirement or separation.",
  ],
  agree: "I agree to this request",
  decline: "I don't agree",
  answering: "Saving",
  declineNote:
    "If you don't agree, their request page will say so, and we'll give them general information only. We won't tell them anything else.",
  states: {
    "wrong-account":
      "This link was sent to a different email address. Sign out, then sign in with the address the email came to.",
    expired:
      "This link has expired. Ask the person who made the request to send us a message, and we can send a new one.",
    confirmed: "You've already agreed to this request. It's on your portal page.",
    declined: "You've already said no to this request.",
    closed: "This request has been closed.",
    "not-found": "This link doesn't match a request. A newer link may have replaced it.",
  },
  done: {
    confirmed: "Thank you. The request is on your portal page now, with its messages.",
    declined: "We've recorded your answer. Nobody at MISSION 20 will work on your retirement or separation for them.",
  },
  failed: "We couldn't save your answer just now. Try again in a few minutes.",
} as const;

export const staffCopy = {
  reminder:
    "An emailed confirmation shows that someone who reads that address agreed. It isn't proof of identity or legal authority. Never contact a command, submit anything or act for a family on the strength of it.",
  queues: {
    unassigned: "Unclaimed",
    mine: "Assigned to you",
    others: "Assigned to other staff",
    closed: `Closed, deleted ${retentionWindow}`,
  },
  empty: "Nothing here.",
  columns: {
    reference: "Reference",
    category: "Help with",
    status: "Status",
    consent: "Agreement",
    updated: "Updated",
  },
  overdue: (days: number) =>
    `The oldest unclaimed request has waited ${days} ${days === 1 ? "day" : "days"}. We promise families a reply ${familyService.responseTime}.`,
  claim: "Claim",
  release: "Release",
  assign: "Assign to",
  assignSubmit: "Assign",
  unassigned: "Nobody",
  statusLegend: "Move to",
  noteLabel: "Note for the family",
  noteHelp:
    "Shown with the status change. Write it for the family; use an internal note for anything meant only for staff.",
  setStatus: "Update status",
  replyLabel: "Reply to the family",
  internalLabel: "Internal note",
  internalHelp: "Seen by staff only.",
  sendReply: "Send reply",
  addNote: "Add note",
  closeHelp: `Closing a request ends it for the family and deletes it, with its messages and history, ${retentionWindow}.`,
  closedMessages: "This case is closed, so nobody can add messages or notes.",
  closedAt: "Closed",
  deletionDue: "Deleted by",
  reissue: "Send a new confirmation link",
  reissueHelp: "For when the first email didn't arrive or the link expired. The old link stops working.",
  claimFirst: "Claim this case before changing it.",
  errors: {
    "consent-required": "This step needs the service member's agreement first.",
    "claim-first": "Claim this case before changing it.",
    "no-change": "Nothing changed.",
    "not-allowed": "You can't do that on this case.",
    "not-staff": "That person can't be assigned to this case.",
    "case-closed": "This case is closed.",
    "too-many-messages": "Too many messages on this case today.",
    "reason-required": "Say why it's being removed, in up to 300 characters. The family sees this.",
    failed: "That didn't save. Try again.",
  },
  internalTag: "Internal",
  documents: {
    heading: "Documents",
    reminder:
      "Open a document only to answer this request. Remove anything that shows an ID number, an account number or medical details.",
    remove: "Remove",
    removeLabel: (label: string) => `Remove “${label}”`,
    removing: "Removing",
    reasonLabel: "Why it's being removed",
    reasonHelp: "The family sees this. For example: It showed an ID number.",
  },
} as const;

export const emailCopy = {
  footer:
    "MISSION 20 is independent. It isn't part of the Department of Defense or any military branch, and it will never ask you for money, passwords or ID numbers.",
  consent: {
    subject: "Please confirm a request for help with MISSION 20",
    body: (applicantName: string, url: string) =>
      `${applicantName} asked MISSION 20, an independent education service, for help with a question about your military retirement or separation. We only help with decisions about your own service if you agree.\n\nOpen this link to read what they wrote and answer:\n${url}\n\nThe link works for ${caseLimits.consentDays} days. If you don't recognize this, ignore the email and nothing will happen.`,
  },
  update: {
    subject: "Your MISSION 20 request has an update",
    body: (reference: string, url: string) =>
      `There's something new on your family assistance request ${reference}. Sign in to read it:\n${url}\n\nFor your privacy, we don't put the details in email.`,
  },
  closed: {
    subject: "Your MISSION 20 request is closed",
    body: (reference: string, url: string) =>
      `We've closed your family assistance request ${reference}. Sign in to read our last message:\n${url}\n\nWe delete closed requests, with their messages, ${retentionWindow}. Copy anything you want to keep before then. For your privacy, we don't put the details in email.`,
  },
  staffNewCase: {
    subject: "New family assistance request",
    body: (reference: string, url: string) => `${reference} is waiting in the staff console:\n${url}`,
  },
  staffActivity: {
    subject: "Activity on a family assistance request",
    body: (reference: string, url: string) => `${reference} has something new from the family:\n${url}`,
  },
} as const;
