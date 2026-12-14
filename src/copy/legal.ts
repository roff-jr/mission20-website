import type { CopyReview } from "./review";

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
        "MISSION 20 is an independent retirement-planning and financial-education platform for service members and their families, operated by {legalName}.",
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
        "A family assistance request lives in a private account. Only you, a service member who confirmed the request, and our staff can open it. We keep a closed request for {familyCaseRetention}, and then delete it.",
        "We never ask for your Social Security number, military ID number, passwords, account credentials or medical details.",
      ],
    },
    {
      heading: "What we collect",
      body: [
        "Contact form: your name, email address, optional phone number, a broad description of your service and timeline, and your message.",
        "Family assistance: your email address, the name you give, your relationship to the service member, their branch, the kind of help you need, your summary and the messages on the request. When you ask about a service member's own retirement or separation, we also keep the email address you give for them, so we can ask whether they agree.",
        "We record when a request changes and who changed it, so you and our staff can see its history.",
        "Technical data: our hosting provider processes standard request data (such as IP address and browser type) to deliver and protect the site. We don't use advertising trackers.",
      ],
    },
    {
      heading: "Who processes it",
      body: [
        "Hosting: Vercel. Contact and family assistance requests: stored with Supabase. Emails about family requests: sent through Resend. Each acts as a processor on our behalf.",
        "Emails about a family request say only that something changed, or that the request has closed, with a link to the private page. They don't include anything anyone wrote in it. The email asking a service member to agree gives the name of the person who asked, so they can tell whether it's genuine.",
        "We don't sell personal information or share it for advertising.",
      ],
    },
    {
      heading: "Your choices",
      body: [
        "You can ask us what we hold about you, ask us to correct it or ask us to delete it by writing to {email}. That includes a family assistance request, open or closed.",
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
        "Our help is general information and administrative assistance. It isn't legal advice, and we don't represent you or the service member to anyone.",
        "We help with a service member's own retirement or separation only after they confirm by email that they agree. That email tells us they agreed. It doesn't prove who they are or give anyone legal authority, and we never act in their place.",
        "Family assistance is free. No payment, to us or anyone else, makes a military approval more likely.",
        "Only share what you have the right to share. Never include Social Security numbers, military ID numbers, passwords, account details, medical records, classified information or anything about where a unit is or what it's doing.",
      ],
    },
    { heading: "Who we are", body: ["{legalName}, {address}."] },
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
