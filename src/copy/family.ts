import { familyService, redCross, type FamilySourceId } from "@/config/family";
import type { CopyReview } from "./review";

/**
 * Military Family Assistance copy.
 *
 * This deck differs from the supporting pages (pages.ts) in one way: it
 * states procedures, because a family in an emergency needs the steps on the
 * page, not a link to go and find them. Every procedural statement carries
 * the official pages it comes from (src/config/family.ts), each with the date
 * it was last checked. Nothing here may be written from memory.
 *
 * Branch-specific rules appear only where the current regulation has been
 * confirmed. Elsewhere the copy sends families to the unit's personnel office.
 *
 * Standing rules for this deck (from the expansion brief):
 * - Never promise leave, retirement or separation approval.
 * - Never claim authority to release a service member, or any influence.
 * - Never suggest a family member can retire or separate a service member
 *   without the member's consent and lawful authority.
 * - Keep general information, administrative assistance and legal advice
 *   clearly apart. MISSION 20 gives the first two, never the third.
 * - Family assistance is free. Never suggest paying speeds anything up.
 */
export const familyCopyReview: CopyReview = {
  deck: "Military family assistance",
  requiredRoles: ["benefits", "legal", "community"],
  approvals: [],
};

/** A statement a family may act on, with the official pages behind it. */
export type Cited = { text: string; sources: readonly FamilySourceId[] };

export const familyCategories = [
  {
    code: "A",
    slug: "emergency-leave",
    href: "/family/emergency-leave",
    title: "Emergency leave assistance",
    summary:
      "How the Red Cross emergency message works, what to have ready when you call and who decides whether the service member comes home.",
  },
  {
    code: "B",
    slug: "early-retirement",
    href: "/family/early-retirement",
    title: "Early retirement assistance",
    summary:
      "Retirement, separation and medical retirement compared, what happened to the early-retirement authority and which questions to take to the personnel office.",
  },
  {
    code: "C",
    slug: "separation-and-transition",
    href: "/family/separation-and-transition",
    title: "Separation and transition support",
    summary:
      "The transition timeline, the decisions a spouse has to sign and where healthcare, retired pay and VA claims fit.",
  },
  {
    code: "D",
    slug: "documents",
    href: "/family/documents",
    title: "Family documentation support",
    summary:
      "Seven checklists of what to gather before you need it, from the details the Red Cross asks for to powers of attorney.",
  },
] as const;

export const familyHubCopy = {
  lead: "For spouses, parents and families of service members: how emergency leave works, what early retirement and separation involve, and which papers to have ready. Free, and independent of the military.",
  emergency: {
    heading: "If someone is seriously ill, dying or has died",
    body: "Contact the American Red Cross first, and don't wait for us. Their emergency line is free, it's answered at any hour, and it's how a verified emergency message reaches the service member's command.",
    call: `Call the Red Cross: ${redCross.phone}`,
    danger: "If anyone is in immediate danger, call 911.",
    sources: ["redCross"],
  },
  categoriesHeading: "Where to start",
  decidersHeading: "Who decides what",
  decidersLead:
    "Most of what families worry about is decided by the military. Knowing who decides saves time, and it protects you from anyone who claims they can decide it for a fee.",
  deciders: [
    {
      matter: "Emergency leave",
      decides: "The service member's commander, under the branch's leave rules.",
      others: "The Red Cross verifies the emergency and relays the message. We explain the steps.",
      sources: ["redCross"],
    },
    {
      matter: "Early retirement",
      decides: "The service member's branch, and only through a program the branch has opened.",
      others: "The service member applies, if they choose to. We explain what to ask.",
      sources: ["teraArmy"],
    },
    {
      matter: "Separation",
      decides: "The branch, on the service member's request or by its own decision.",
      others: "We explain the transition requirements and the family's part in them.",
      sources: ["tap"],
    },
    {
      matter: "Medical retirement or separation",
      decides: "The service's disability evaluation.",
      others: "We explain the difference between the outcomes and where to confirm them.",
      sources: ["dfasDisability"],
    },
    {
      matter: "Survivor Benefit Plan at retirement",
      decides:
        "The service member makes the election. A spouse must agree in writing, before a notary, to anything less than full spouse coverage.",
      others: "DFAS administers the plan. We explain the choice so you can make it together.",
      sources: ["sbp"],
    },
  ],
  helpHeading: "General information, administrative help and legal advice",
  helpLead: "These are different things, and it matters which one you're getting.",
  help: [
    {
      name: "General information",
      given: true,
      text: "These pages: what the procedures are, who runs them and where to confirm each one. Anyone can read them.",
    },
    {
      name: "Administrative assistance",
      given: true,
      text: "Help putting your own papers and questions in order, and finding the office that handles your situation. We don't contact a command, file anything or act for anyone.",
    },
    {
      name: "Legal advice",
      given: false,
      text: "Advice on your rights in your situation comes from a lawyer. Military legal assistance offices give it free to eligible service members and families. MISSION 20 doesn't give legal advice and doesn't represent anyone, and nothing on this site creates an attorney-client relationship.",
    },
  ],
  givenLabel: "MISSION 20 provides this",
  notGivenLabel: "MISSION 20 does not provide this",
  doesHeading: "What we do",
  does: [
    "Explain the procedure that applies to your situation, and who decides.",
    "Help you prepare the information an official office will ask for.",
    "Point you to the right office, and to free help where it exists.",
    `Reply to every family question ${familyService.responseTime}, at no cost.`,
  ],
  doesntHeading: "What we never do",
  doesnt: [
    "Promise that leave, a retirement or a separation will be approved.",
    "Claim any authority to release a service member, or any influence over a military decision.",
    "Contact a command, or speak for the military or any government office.",
    "Act for a service member without their consent and lawful authority.",
    "Prepare, alter or imitate military orders, letters or medical records.",
    "Charge a family for assistance. Paying anyone never buys an approval.",
    "Ask for Social Security numbers, passwords, account details, classified information or anything about where a unit is or what it's doing.",
  ],
  free: "Family assistance is free. MISSION 20 never asks a family for payment.",
  cta: "Request family assistance",
} as const;

export const emergencyLeaveCopy = {
  lead: "When a close family member is seriously ill, dying or has died, a service member may be able to come home on emergency leave. Most families start with the Red Cross. The command makes the decision.",
  stepsHeading: "What happens, in order",
  steps: [
    {
      title: "Contact the Red Cross",
      text: `Call ${redCross.phone} at any hour, or start a message online or in the Hero Care app. It's free. The service covers active-duty members, activated National Guard and Reserve members, and their families.`,
      sources: ["redCross"],
    },
    {
      title: "Answer their questions",
      text: "They'll ask for the service member's full name, rank, branch, date of birth or Social Security number and unit address. They'll also ask what has happened and where they can confirm it, such as the hospital, doctor or funeral home. Give these details to the Red Cross only.",
      sources: ["redCross"],
    },
    {
      title: "The Red Cross verifies and relays",
      text: "They confirm the emergency with the hospital, doctor or funeral home, then send the message to the service member's command. The Red Cross doesn't grant leave.",
      sources: ["redCross"],
    },
    {
      title: "The command decides",
      text: "Whether the service member goes home, and for how long, is the commander's decision under the branch's own rules. The unit may ask for more information. If it does, follow what the unit asks.",
      sources: ["redCross", "armyLeave"],
    },
  ] satisfies readonly (Cited & { title: string })[],
  rulesHeading: "The rules behind the decision",
  rules: [
    {
      text: "In the Army, emergency leave is covered by AR 600-8-10, Leaves and Passes, at paragraph 5-10.",
      sources: ["armyLeave"],
    },
    {
      text: "The Navy, Marine Corps, Air Force, Space Force and Coast Guard each have their own leave rules. We don't list their regulation numbers here because we haven't confirmed the current editions. The unit's personnel office can tell you which one applies.",
      sources: [],
    },
  ] satisfies readonly Cited[],
  money: {
    heading: "If the trip costs money you don't have",
    text: "The military aid societies can help with emergency travel and other urgent costs, and the Red Cross can connect you to them through the same emergency line.",
    sources: ["redCross"],
  },
  neverPay: {
    heading: "Leave isn't for sale",
    text: "There's no fee for leave and no leave papers to buy. A service member may pay for their own travel home, but that money never has to go through a stranger. Anyone who asks you to pay for leave papers, a leave fee or a release is running a scam.",
    sources: ["ftcMilitaryRomance", "cidRomance"],
  },
  usHeading: "Where MISSION 20 fits",
  us: [
    "Before anything happens, we can help you put the details the Red Cross asks for in one place, so you aren't hunting for a unit address at three in the morning.",
    "Afterwards, we can explain what you were told and which office to ask next.",
  ],
  usNot:
    "We can't contact a command, confirm an emergency, request leave or speed up a decision. In an emergency, go to the Red Cross directly.",
  checklistLink: "Open the emergency information checklist",
} as const;

export const earlyRetirementCopy = {
  lead: "Families often ask whether a service member can leave early, and sometimes the answer is yes. The decision belongs to the service member and their branch. It depends on years served, the branch's needs and the member's health.",
  consent: {
    heading: "Only the service member can ask",
    text: "A spouse or parent can't request a retirement or separation for a service member, and neither can MISSION 20. Before we help with anything about a service member's own retirement or separation, we confirm with the service member that they want our help.",
  },
  kindsHeading: "How service can end",
  kindsLead: "These terms get used loosely. Here is what each one means, with the official page to confirm it against.",
  kinds: [
    {
      name: "Regular retirement",
      text: "Normally reached after 20 years of service, with retired pay. The official estimate of that pay comes through the service member's branch.",
      sources: ["militaryPay", "teraArmy"],
    },
    {
      name: "Early retirement (TERA)",
      text: "The Temporary Early Retirement Authority let some members retire with at least 15 but fewer than 20 years of service, at reduced retired pay. The Army's benefits site says the authority to approve new TERA retirements ended on 28 February 2018. The law has been extended since, but whether any branch offers early retirement now is something only that branch can tell you.",
      sources: ["teraArmy", "teraComptroller"],
    },
    {
      name: "Separation",
      text: "Leaving before reaching retirement, at the end of a service commitment or earlier with the branch's approval. It doesn't come with retired pay, and the transition requirements still apply.",
      sources: ["tap"],
    },
    {
      name: "Medical retirement or separation",
      text: "When a medical condition stops a service member from doing their job, the service's disability evaluation decides what happens. A member found unfit with a disability rating of 30 percent or more is retired, even before 20 years. Below 30 percent, a member with fewer than 20 years is separated, usually with severance pay. A medical retirement can start on a temporary list while the condition is reassessed.",
      sources: ["dfasDisability"],
    },
  ] satisfies readonly (Cited & { name: string })[],
  familyHeading: "What a family can do",
  family: [
    "Talk it through. A decision this size changes the whole household's income and healthcare, and often where you live.",
    "Help gather records the service member asks for, such as paperwork from civilian doctors.",
    "Read the official pages together and write down the questions for the personnel office.",
    "If you're the spouse, know that the Survivor Benefit Plan needs your written agreement for anything less than full spouse coverage.",
  ],
  askHeading: "Questions for the personnel office",
  ask: [
    "Is any early-retirement or voluntary separation program open for my job and years of service?",
    "What would leaving now mean for retired pay, healthcare and any bonus I've been paid?",
    "If my health is the reason, how does the disability evaluation start, and who explains it to me?",
  ],
  nextLink: "Separation and transition",
} as const;

export const transitionCopy = {
  lead: "Leaving the military changes a family's income and healthcare, and sometimes its home. Most deadlines fall on the service member, but some decisions need the family too.",
  timelineHeading: "The deadlines that matter",
  timeline: [
    {
      when: "Two years before",
      text: "Military OneSource recommends that members who are retiring start the transition process at least two years before their date.",
      sources: ["tap"],
    },
    {
      when: "365 days before, at the latest",
      text: "Initial counseling and pre-separation counseling, both part of the Transition Assistance Program, must start no later than 365 days before the separation or retirement date. If a separation wasn't expected, they start as soon as possible.",
      sources: ["tap"],
    },
    {
      when: "90 days before, at the latest",
      text: "The Capstone review, which confirms the service member has met the transition requirements, happens no later than 90 days before separation.",
      sources: ["tap"],
    },
  ] satisfies readonly (Cited & { when: string })[],
  decisionsHeading: "Decisions the family shares",
  decisions: [
    {
      title: "Survivor Benefit Plan",
      text: "At retirement, a married member who chooses less than full spouse coverage, child-only coverage or no coverage needs the spouse's notarized agreement. These elections are very hard to change later, so read DFAS's explanation together before anyone signs.",
      sources: ["sbp"],
    },
    {
      title: "Healthcare",
      text: "Coverage changes when a service member retires or separates, and some choices have enrollment deadlines. Check your family's options on TRICARE's own site.",
      sources: ["tricare"],
    },
    {
      title: "Retired pay",
      text: "Only the official estimate counts. Ask for it through the service member's branch, and read it alongside the Department of Defense's explanation of military retirement.",
      sources: ["militaryPay"],
    },
    {
      title: "VA disability claims",
      text: "Accredited representatives from veterans service organizations help with claims free of charge. VA says only accredited people may help with a claim, and nobody may charge you to prepare and file an initial claim.",
      sources: ["vaAccredited"],
    },
  ] satisfies readonly (Cited & { title: string })[],
  usHeading: "Where MISSION 20 fits",
  us: "Planning for the money side of leaving is what MISSION 20 was built for. The retirement planning guide walks through each stage, and the planning console shows the gap between the income you'll have and the income you'll need, on your own device.",
  planningLink: "Retirement planning",
  consoleLink: "Open the planning console",
} as const;

export type Checklist = {
  slug: string;
  code: string;
  title: string;
  summary: string;
  items: readonly string[];
  note: string;
  sources: readonly FamilySourceId[];
};

export const documentsCopy = {
  lead: "Checklists of what to gather before you need it. They're lists, not forms. Nothing here is an official document, and no office will accept a printout of this page.",
  listsHeading: "Seven checklists",
  storage:
    "Ticks are saved in this browser only, so you can come back to a list later. Nothing else is stored, and there's nothing to type. Clear them whenever you like.",
  keep: "Keep the papers themselves somewhere safe. Don't email papers to MISSION 20. If we need to see one, we'll ask you to add it to your private request page, with ID numbers covered.",
  progress: "{done} of {total} ticked",
  clear: "Clear my ticks",
  print: "Print this list",
  back: "All checklists",
  checklists: [
    {
      slug: "emergency-information",
      code: "D1",
      title: "Emergency information to have ready",
      summary: "What the Red Cross asks for, collected in one place before you ever need it.",
      items: [
        "The service member's full legal name, rank and branch.",
        "Their date of birth. The Red Cross accepts it in place of a Social Security number.",
        "Their unit's name and mailing address, exactly as the unit gave it to you.",
        "Any family contact the unit gave you, such as a rear detachment or family readiness contact.",
        `The Red Cross emergency number saved in your phone: ${redCross.phone}.`,
        "Who else in the family should hear the news, and who will tell them.",
      ],
      note: "Keep this with your own papers. Give these details to the Red Cross when you call, never to MISSION 20.",
      sources: ["redCross"],
    },
    {
      slug: "medical-emergency",
      code: "D2",
      title: "When someone is seriously ill or injured",
      summary: "The details the Red Cross needs to confirm a medical emergency quickly.",
      items: [
        "The patient's full name and how they're related to the service member.",
        "The hospital's name, address and main phone number.",
        "The name of the doctor treating them, if you know it.",
        "What has happened, in plain words, as the doctor described it to you.",
        "Your own name and a phone number where you can be reached.",
      ],
      note: "The Red Cross confirms the emergency with the hospital or doctor. You don't need to send medical records to anyone for that, and MISSION 20 never needs them.",
      sources: ["redCross"],
    },
    {
      slug: "death-in-the-family",
      code: "D3",
      title: "After a death in the family",
      summary: "What the Red Cross will ask when you report a death.",
      items: [
        "The full name of the person who died and how they were related to the service member.",
        "The funeral home's name and phone number.",
        "The date and place of the funeral, once it's set.",
        "The doctor or hospital, if a funeral home isn't involved yet.",
        "Your own name and a phone number where you can be reached.",
      ],
      note: "The Red Cross confirms a death with the funeral home, doctor or hospital before relaying the message.",
      sources: ["redCross"],
    },
    {
      slug: "relationship",
      code: "D4",
      title: "Showing how you're related",
      summary: "Papers an office may ask for before it discusses a service member's affairs with you.",
      items: [
        "Marriage certificate, for a spouse.",
        "Birth certificates that name the parents, for children and parents.",
        "Adoption, guardianship or custody papers, where they apply.",
        "Your dependent ID card, if you have one.",
        "Divorce or name-change papers, if names don't match across documents.",
      ],
      note: "Keep the originals at home. The office that asks will tell you whether it needs a copy and how to send it.",
      sources: [],
    },
    {
      slug: "power-of-attorney",
      code: "D5",
      title: "Powers of attorney",
      summary:
        "A power of attorney lets someone act for the service member in the matters it names. Arrange one before you need it.",
      items: [
        "Find the nearest military legal assistance office with the official locator. Eligible service members and families get help there free.",
        "Decide with the service member what it should cover, such as one bank account, a car sale or a lease.",
        "Ask the legal office whether a general or a specific power of attorney fits, and when it should end.",
        "Check that each bank, landlord or office will accept it before you rely on it.",
        "Keep the original somewhere safe, and know where the service member keeps theirs.",
      ],
      note: "MISSION 20 doesn't draft powers of attorney or advise on them. A lawyer at the legal assistance office does both.",
      sources: ["legalAssistance"],
    },
    {
      slug: "authorized-representative",
      code: "D6",
      title: "Speaking for someone with an agency",
      summary: "Each agency has its own rules for letting a family member act for a service member.",
      items: [
        "List the agencies your family deals with, such as DFAS, TRICARE and VA.",
        "Ask each one how a family member can be authorized to speak for the service member. A power of attorney isn't always enough.",
        "For VA claims, use an accredited representative. Veterans service organizations provide them free.",
        "Keep a note of who is authorized where, and when each authorization ends.",
      ],
      note: "Nobody, MISSION 20 included, should act for a service member with an agency unless the service member has agreed and the agency has accepted the authorization.",
      sources: ["vaAccredited"],
    },
    {
      slug: "retirement-or-separation",
      code: "D7",
      title: "Getting ready for retirement or separation",
      summary: "The family's side of the transition, in the order it usually comes up.",
      items: [
        "Know the date transition counseling must start: no later than 365 days before the service member leaves.",
        "If retiring, ask for the official retired pay estimate.",
        "Read the Survivor Benefit Plan options together before the election is signed.",
        "Choose healthcare coverage for after service, and note any enrollment deadline.",
        "Get copies of medical records before the service member leaves.",
        "If a VA claim is likely, contact an accredited representative early.",
        "Run the MISSION 20 planning console together to see the income gap.",
      ],
      note: "Every date and rule here has an official source below. Confirm them for your own situation.",
      sources: ["tap", "militaryPay", "sbp", "tricare", "vaAccredited"],
    },
  ] satisfies readonly Checklist[],
} as const;

export const scamCopy = {
  lead: "Scammers target military families because they know how worried you are. The most common story is a service member who needs money for leave papers, a fee or a flight before they can come home. Leave has no fee, there are no papers to buy, and a real service member never needs money sent through a stranger to get home.",
  factsHeading: "Facts that stop most scams",
  facts: [
    {
      text: "Leave has no fee, and there are no leave papers to buy. A service member may pay for their own trip home, but they never need money sent to someone else to arrange it.",
      sources: ["ftcMilitaryRomance", "cidRomance"],
    },
    {
      text: "If someone you met online asks you for money, for any reason, they're a scammer, however long you've been talking.",
      sources: ["ftcImpostor"],
    },
    {
      text: "A request for gift cards, a wire transfer, a payment app or cryptocurrency is a warning sign on its own.",
      sources: ["ftcMilitaryRomance"],
    },
    {
      text: "Nobody outside the military can get a service member released, retired early or sent home, whatever they charge.",
      sources: [],
    },
  ] satisfies readonly Cited[],
  signsHeading: "Requests to treat as a scam",
  signs: [
    {
      text: "Money for leave papers, a flight home, communication fees, medical bills or marriage processing.",
      sources: ["cidRomance"],
    },
    {
      text: "A profile built from someone else's photos. Scammers often use real service members' pictures.",
      sources: ["ftcMilitaryRomance"],
    },
  ] satisfies readonly Cited[],
  checkHeading: "How to check",
  check: [
    "Search the person's photos with a reverse image search. If the name or details don't match, it's a scam.",
    "Don't send money, gift cards or account details while you check.",
    "Talk it over with someone you trust before you do anything else.",
  ],
  checkSources: ["ftcMilitaryRomance"] as readonly FamilySourceId[],
  sentMoney: {
    heading: "If you've already sent money",
    text: "Contact the company you used to send it, such as the bank, wire service or gift card company. Report the fraud and ask them to reverse the payment.",
    sources: ["ftcMilitaryRomance"],
  },
  reportHeading: "Where to report it",
  report: [
    { name: "Federal Trade Commission", source: "reportFraud" },
    { name: "FBI Internet Crime Complaint Center", source: "ic3" },
  ] satisfies ReadonlyArray<{ name: string; source: FamilySourceId }>,
  reportNote: "Report the profile to the app or site where you met, too.",
  usHeading: "How to recognize MISSION 20",
  us: [
    "Family assistance is free. We never ask a family for payment.",
    "We never ask for Social Security numbers, passwords or account details.",
    "We don't contact commands, arrange leave or claim any influence over a military decision.",
  ],
  impostor:
    "If someone using the MISSION 20 name asks you for money, it isn't us. Stop, and tell us through this website.",
} as const;

export const requestCopy = {
  lead: `Tell us what's happening and we'll explain the procedure that applies, who decides and what to prepare. It's free, and we reply ${familyService.responseTime}.`,
  urgentHeading: "Is this an emergency?",
  questionHeading: "If it isn't an emergency",
  question:
    "Start a private request. You sign in with a code we email you, so there's no password to remember, and the request gets its own page where you can follow our review and write back.",
  questionCta: "Request family assistance",
  beforeHeading: "Before you write",
  before: [
    "A message to MISSION 20 isn't an official military application or request, and it doesn't start any military process.",
    "We don't need, and won't accept, Social Security numbers, military ID numbers, passwords, account details, medical records or anything about where a unit is or what it's doing.",
    "We help with a service member's own retirement or separation only when they've agreed, and we confirm that with them.",
    "Our help is general information and administrative assistance. It isn't legal advice, we don't represent anyone, and sending a request doesn't create an attorney-client relationship with MISSION 20 or anyone else.",
  ],
  staffLabel: "Who reads family questions",
  responseLabel: "Reply time",
  costLabel: "Cost",
  cost: "Free",
  portalHeading: "Rather not sign in?",
  portal:
    "Send your question through our contact form, and choose “Family member” when it asks about your connection to service. We'll reply by email. There's no tracking page for a contact form message.",
  portalCta: "Write to us",
} as const;

export const familyHomeCopy = {
  switchPrompt: "Supporting someone who serves?",
  switchLink: "Family assistance",
  label: "FAMILY ASSISTANCE",
  heading: "When duty keeps families apart, understanding the right procedures matters.",
  lead: "Emergency leave, early retirement, separation and the paperwork around them, explained for the people at home. Free, and independent of the military.",
  emergency: "In an emergency, contact the Red Cross first. They answer at any hour:",
  cta: "Get family assistance",
} as const;

export const familySourcesCopy = {
  heading: "Official sources",
  checked: "Checked",
  note: "MISSION 20 is independent and not affiliated with any of these organizations. Confirm details for your own situation with them.",
} as const;
