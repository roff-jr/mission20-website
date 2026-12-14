import { caseLimits } from "@/config/family-cases";
import type { CopyReview } from "./review";

const linkMinutes = caseLimits.documentLinkSeconds / 60;

/**
 * Drafts of the legal documents, written to be read. They are structure and
 * plain-language intent, NOT legal text: qualified counsel must review and
 * approve them (counsel.approvedBy) before launch, and the launch gate blocks
 * production until they have. Bracketed tokens are company facts MISSION 20
 * supplies (src/config/company.ts).
 */
export const legalCopyReview: CopyReview = {
  deck: "Legal documents",
  requiredRoles: ["financial", "legal", "community"],
  approvals: [],
};

/** Who approved the legal documents (name and date), once qualified counsel has. */
export const counsel: { approvedBy: string | null; date: string | null } = { approvedBy: null, date: null };

export type LegalSection = { heading: string; body: readonly string[] };

export const legalDraftNotice = "Draft for legal review. This text has not yet been approved by counsel.";

export const legalCopy: Record<"disclosures" | "privacy" | "terms" | "accessibility", readonly LegalSection[]> = {
  disclosures: [
    {
      heading: "What MISSION 20 is",
      body: [
        "MISSION 20 is an independent retirement-planning and financial-education platform for service members and their families, operated by {legalName}, incorporated in {incorporationJurisdiction}.",
        "It provides general education and planning tools. It does not provide individualized investment, tax or legal advice, and it does not sell or recommend investment products.",
      ],
    },
    {
      heading: "Independence",
      body: [
        "MISSION 20 is not affiliated with, endorsed by or acting for the U.S. Department of Defense, the Department of Veterans Affairs, any branch of service or any other government agency.",
        "Links to official sources are provided so you can confirm information; they do not imply any relationship.",
      ],
    },
    {
      heading: "How MISSION 20 is paid",
      body: ["{compensationModel}"],
    },
    {
      heading: "Registration and licensing",
      body: ["{licenseInformation}"],
    },
    {
      heading: "Projections and estimates",
      body: [
        "Projections in the planning console are illustrations based on the information you provide and the assumptions shown. Actual outcomes may vary based on investment performance, inflation, taxes, fees, retirement rules and personal circumstances.",
        "The readiness estimate is an educational summary, not a validated financial assessment.",
      ],
    },
  ],
  privacy: [
    {
      heading: "The short version",
      body: [
        "The planning console runs in your browser. Your answers stay in that browser tab and are never sent to us.",
        "If you contact us, we keep what you send only to reply, for {contactRetention}, and then delete it.",
        "A family assistance request lives in a private account. Only you, a service member who confirmed the request, and our staff can open it. We keep a closed request for {familyCaseRetention}, and then delete it, apart from a short record of its dates that we keep for {familyRecordRetention}.",
        "We never ask for your Social Security number, military ID number, passwords, account credentials or medical details.",
      ],
    },
    {
      heading: "What we collect",
      body: [
        "Contact form: your name, email address, optional phone number, a broad description of your service and timeline, and your message.",
        "Family assistance: your email address, the name you give, your relationship to the service member, their branch, the kind of help you need, your summary and the messages on the request. When you ask about a service member's own retirement or separation, we also keep the email address you give for them, so we can ask whether they agree.",
        "We record when a request changes and who changed it, so you and our staff can see its history. If a service member agrees, declines or later withdraws, we record that too.",
        "If you add documents to a request, we keep a redrawn copy of each one and the few words you used to describe it. The section on documents below explains how.",
        "Technical data: our hosting provider processes standard request data (such as IP address and browser type) to deliver and protect the site. We don't use advertising trackers.",
      ],
    },
    {
      heading: "Who processes it",
      body: [
        "Hosting: Vercel. Contact and family assistance requests, and documents added to them: stored with Supabase. Emails about family requests: sent through Resend. Each acts as a processor on our behalf.",
        "Emails about a family request say only that something changed, or that the request has closed, with a link to the private page. They don't include anything anyone wrote in it. The email asking a service member to agree gives the name of the person who asked, so they can tell whether it's genuine.",
        "We don't sell personal information or share it for advertising.",
      ],
    },
    {
      heading: "Cookies and storage in your browser",
      body: [
        "The family portal sets cookies that keep you signed in. The portal needs them to work, scripts on the page can't read them, and they aren't used to follow you around the web.",
        "The planning console keeps your answers in the browser tab you're using, and the document checklists keep your ticks in this browser. Neither is sent to us.",
        "We don't use analytics, advertising or social media cookies. We don't track visitors across other sites or over time, so every visit is treated the same whether or not your browser sends a Do Not Track signal.",
      ],
    },
    {
      heading: "How we protect family requests",
      body: [
        "Requests are stored with Supabase in the United States. The database itself checks who is asking before it returns a request, so the rule about who can see what doesn't rest on the website alone.",
        "Staff see only requests waiting to be claimed and the ones assigned to them. Administrators can see every request. Staff notes on a request are never shown to the family.",
        "Every connection to the site and to the database is encrypted. Sign-in uses a one-time code sent by email, so there's no password to steal or reuse.",
      ],
    },
    {
      heading: "Documents you add",
      body: [
        "We don't keep the file you send. Our server redraws it first: a photo is saved again as a plain picture, without its location or camera details, and a PDF is rebuilt page by page from pictures of its pages, which leaves behind any scripts, attachments or hidden content. We keep that copy and your description of it. We never keep the original or its file name. A file that can't be redrawn is refused.",
        `The people who can open the request can open its documents: you, a service member who confirmed the request, and our staff. A document opens through a link that works for ${linkMinutes} minutes. Every time anyone opens a document, the request's history records it.`,
        "A document is deleted when the person who added it deletes it, when our staff remove it, or with its request. If a service member withdraws their agreement, the documents they added are deleted. The short record we keep after a request is deleted holds no documents, descriptions or counts.",
        "The files are stored apart from the database and aren't in its daily backups. Descriptions are part of the request, so like the rest of it they can remain in a backup for up to {backupRetention} after deletion.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "A closed family request is kept for {familyCaseRetention}, then deleted with its messages, history and documents. An open request is kept while it's open.",
        "When we delete a closed request, we keep a short record of it for {familyRecordRetention} from the day it closed: its reference, when it opened and closed, and whether the service member agreed, declined or withdrew, with the date. It holds no names, email addresses, summary or messages. It lets us answer a question or a complaint about a request after the request itself is gone.",
        "Contact form messages are kept for {contactRetention}, then deleted.",
        "Supabase keeps daily backups of the database for {backupRetention}, so a deleted request can remain in a backup for up to {backupRetention} after it's deleted.",
        "Vercel and Supabase keep records of requests to the site and of sign-ins, such as IP addresses and times, for {securityLogRetention}. Resend keeps a record of each email we send for {emailLogRetention}.",
      ],
    },
    {
      heading: "Your choices",
      body: [
        "You can ask us what we hold about you, ask us to correct it or ask us to delete it by writing to {email}. That includes a family assistance request, open or closed. We reply from that address to check the request came from you, and we answer within {privacyResponseTime}.",
        "{statePrivacyRights}",
        "You can clear the planning console's answers at any time with 'Clear my numbers', or by closing the tab.",
      ],
    },
    { heading: "Contact", body: ["{legalName}, {address}. {email}."] },
  ],
  terms: [
    {
      heading: "Using MISSION 20",
      body: [
        "MISSION 20 provides general education. Use it to understand your options and prepare questions, not as a substitute for advice about your own circumstances.",
        "Rules and benefits change. Confirm anything you rely on with official sources before you make a decision.",
      ],
    },
    {
      heading: "Accuracy and limits",
      body: [
        "We work to keep information accurate and current, and every entry shows when it was last reviewed. We can't promise that information is complete, or that any outcome will follow from it.",
      ],
    },
    {
      heading: "Your responsibilities",
      body: ["Don't send sensitive identifiers through the site. Don't misuse the site or try to disrupt it."],
    },
    {
      heading: "Family assistance",
      body: [
        "A family assistance request isn't an official military application, and it doesn't start any military process. Leave, retirement and separation are decided by the service member's command and the military offices our guides name.",
        "Our help is general information and administrative assistance. It isn't legal advice, and we don't represent you or the service member to anyone. Sending a request doesn't create an attorney-client relationship with MISSION 20 or anyone else.",
        "We help with a service member's own retirement or separation only after they confirm by email that they agree. That email tells us they agreed. It doesn't prove who they are or give anyone legal authority, and we never act in their place. They can withdraw their agreement at any time, and then we stop.",
        "Family assistance is free. No payment, to us or anyone else, makes a military approval more likely.",
        "Only share what you have the right to share. Never include Social Security numbers, military ID numbers, passwords, account details, medical records, classified information or anything about where a unit is or what it's doing.",
      ],
    },
    {
      heading: "Documents",
      body: [
        "Add a document only when it helps answer your request, and cover Social Security numbers, ID numbers, account numbers and medical details before you add it. Never add classified material, orders that say where a unit is or will be, or papers you don't have the right to share.",
        "Our staff may remove a document that shows something it shouldn't or doesn't belong on the request. The request's history says why.",
        "Adding a document sends it to no one outside MISSION 20. It doesn't submit anything to the military or start any process. It's there so our staff can read it and answer you.",
      ],
    },
    {
      heading: "Your account",
      body: [
        "You can stop using the family portal at any time, and ask us to delete your request and account by writing to {email}.",
        "We may suspend or close a portal account that's used to harass anyone, to pose as someone else, to run a scam or to send what these terms ask you not to send.",
      ],
    },
    {
      heading: "Availability",
      body: [
        "We may change, pause or stop any part of the site, including the family portal, and it may sometimes be unavailable.",
      ],
    },
    {
      heading: "Our content",
      body: [
        "The text, tools and design of MISSION 20 belong to {legalName}. You may print or share pages for your own use. The official sources we link to belong to their publishers.",
      ],
    },
    { heading: "Liability", body: ["{liabilityTerms}"] },
    { heading: "Governing law and disputes", body: ["{governingLawTerms}"] },
    {
      heading: "Your rights as a consumer",
      body: ["Nothing in these terms takes away rights you have under consumer protection law that can't be waived."],
    },
    { heading: "Who we are", body: ["{legalName}, {address}. Incorporated in {incorporationJurisdiction}."] },
  ],
  accessibility: [
    {
      heading: "Our goal",
      body: [
        "MISSION 20 aims to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, and to be usable with a keyboard, a screen reader, zoom and reduced motion.",
      ],
    },
    {
      heading: "How we check",
      body: [
        "Every page is tested automatically for accessibility on desktop and mobile with each change, and charts always have a written summary and a table.",
        "Automated tests find many problems but not all of them, and the site hasn't yet been audited by people who use assistive technology. Until it has, we don't claim that it fully meets WCAG 2.1 AA.",
        "The 3D room is decorative. Visitors who prefer reduced motion see still images, and nothing on the site depends on the 3D scene.",
      ],
    },
    {
      heading: "Tell us about a problem",
      body: [
        "If something doesn't work for you, write to {email} and tell us the page and what happened. We'll reply within {responseTime}.",
      ],
    },
  ],
};
