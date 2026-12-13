import type { BenefitCategoryId, ResourceCategoryId } from "@/config/taxonomy";
import type { OfficialSourceId } from "@/config/official-sources";
import type { CopyReview } from "./review";

/**
 * Copy for the supporting pages. General education only: no rule, amount,
 * date or eligibility condition is stated here. Those belong in content
 * entries with sources and expert review (docs/content-workflow.md).
 */
export const pagesCopyReview: CopyReview = {
  deck: "Supporting pages",
  requiredRoles: ["benefits", "financial", "community"],
  approvals: [],
};

export const entriesCopy = {
  emptyHeading: "Entries in review",
  empty:
    "Each entry here is written from official sources and published only after expert review. None has been approved yet, so none is shown. Until then, confirm details with the official sources below.",
  sourcesHeading: "Where to confirm",
  sourcesNote: "Official sources. MISSION 20 is independent and not affiliated with any of them.",
} as const;

type CategoryCopy = { intro: string; questions: readonly string[]; sources: readonly OfficialSourceId[] };

export const benefitsCopy = {
  lead: "What you may have earned through service, explained in plain language with its sources. Six drawers, one for each part of a retirement.",
  configHeading: "What applies to you",
  config:
    "Benefits depend on your component (active, Guard or Reserve), your service history and the retirement system you serve under. Every entry says which of these it applies to, when it was last reviewed and where the details come from.",
  vaultHeading: "Six drawers, one for each part of a retirement.",
  categories: {
    "retirement-income": {
      intro:
        "Retired pay, how it may be calculated for your retirement system, and how it fits with other income. The amounts that apply to you come from your official estimate.",
      questions: [
        "Which retirement system do I serve under, and what does it mean for my retired pay?",
        "Where do I get an official estimate, and when should I request one?",
        "How does retired pay change after I retire, and what could reduce it?",
        "What choices do I have to make at retirement, and by when?",
      ],
      sources: ["militaryPay", "dfas"],
    },
    healthcare: {
      intro:
        "How healthcare coverage may change when you retire, for you and your family, and what to decide before it does.",
      questions: [
        "What coverage will I and my family have after I retire, and what will it cost?",
        "Which enrollment decisions have deadlines?",
        "How does coverage change at later ages?",
        "How do VA healthcare and other coverage fit together?",
      ],
      sources: ["tricare", "va"],
    },
    savings: {
      intro:
        "Retirement savings accounts, how contributions and matching work, and what happens to your accounts when you leave.",
      questions: [
        "How much am I contributing, and am I receiving any matching?",
        "What happens to my account when I separate or retire?",
        "Which withdrawal options do I have, and how are they taxed?",
        "How are my savings invested today, and is that still right for my timeline?",
      ],
      sources: ["tsp"],
    },
    investments: {
      intro:
        "Investing outside retirement accounts: the basic ideas, the costs to watch and how to check anyone who offers advice.",
      questions: [
        "What is this money for, and when will I need it?",
        "What am I paying in fees, and for what?",
        "How much could this investment fall, and could I wait for it to recover?",
        "Is the person advising me registered, and how are they paid?",
      ],
      sources: ["investor"],
    },
    family: {
      intro:
        "What your retirement means for your spouse and dependents: coverage, survivor protection and support during the transition.",
      questions: [
        "What would my family receive if I died before or after retirement?",
        "Which survivor options do I need to decide on, and when?",
        "What support is available for my family during the transition?",
        "Does my family know where to find what they would need?",
      ],
      sources: ["militaryOneSource", "dfas"],
    },
    legacy: {
      intro: "Life insurance after service, beneficiaries and estate documents: making sure your plan outlasts you.",
      questions: [
        "What life insurance continues after I leave, and what replaces it?",
        "Are my beneficiary designations current on every account?",
        "Do I have a current will, powers of attorney and healthcare directives?",
        "Who should know where my documents are?",
      ],
      sources: ["va", "militaryOneSource"],
    },
  } satisfies Record<BenefitCategoryId, CategoryCopy>,
} as const;

export const retirementPlanningCopy = {
  stagesHeading: "The six stages.",
  lead: "Retirement isn't one decision. It's a sequence: understand what you've earned, see the gap, build the plan, then make the transition. Here is the whole sequence, and what to do when.",
  checklistsHeading: "What to do, and when",
  checklistsLead:
    "General steps that apply to most retirements. Your own timeline depends on your service and your plans; confirm deadlines with official sources.",
  checklists: [
    {
      when: "Two years or more before you leave",
      items: [
        "Find out which retirement system you serve under.",
        "Request an official retired pay estimate, and note what it assumes.",
        "Start a retirement budget from what you spend now.",
        "Check how your retirement savings are invested and what you contribute.",
      ],
    },
    {
      when: "About a year before",
      items: [
        "Run your numbers in the planning console with your official estimate.",
        "Learn how healthcare coverage changes for you and your family.",
        "Review life insurance and how it continues after service.",
        "Decide what work, if any, comes next, and what it pays.",
      ],
    },
    {
      when: "In the last six months",
      items: [
        "Confirm every enrollment and election deadline, in writing.",
        "Update beneficiary designations and estate documents.",
        "Build an emergency reserve for the transition months.",
        "Keep copies of your service records and benefit decisions together.",
      ],
    },
    {
      when: "After you retire",
      items: [
        "Check your first payments against your estimate.",
        "Review the plan once a year, and whenever your life changes.",
        "Revisit how your savings are invested as you begin to draw on them.",
      ],
    },
  ],
  cta: "Open the planning console",
} as const;

export const investmentPlanningCopy = {
  stagesHeading: "Protect. Grow. Preserve. Distribute.",
  lead: "A simple way to think about money across a career in service and the years after it. Four stages, each with one job. This is general education, not advice about what you should buy or sell.",
  principlesHeading: "Principles that hold at every stage",
  principles: [
    {
      name: "Know what the money is for",
      text: "Money you need soon and money you won't touch for twenty years shouldn't be invested the same way.",
    },
    {
      name: "Spread the risk",
      text: "Diversification won't prevent losses, but it limits how much any one investment can hurt the plan.",
    },
    {
      name: "Watch the costs",
      text: "Fees compound just as returns do. Small differences in cost become large differences over decades.",
    },
    {
      name: "Plan for bad years",
      text: "Markets fall, sometimes for years. A plan that only works when returns are good isn't a plan.",
    },
    {
      name: "Check who advises you",
      text: "Ask anyone offering advice how they're paid, whether they're registered, and whether they must act in your interest.",
    },
  ],
  advisorNote:
    "MISSION 20 provides education. It doesn't recommend investments or manage money. Before you rely on a person or firm for advice, check them with the official tools at Investor.gov.",
} as const;

export const resourcesCopy = {
  heading: "Briefing material, with every source shown.",
  lead: "Guides, checklists and explainers, each with its sources, the retirement systems it applies to and the date it was last reviewed.",
  categoriesHeading: "Eight categories",
  glossaryLink: "Glossary of terms",
  categories: {
    "retirement-basics": "How military retirement works, in plain language.",
    "military-benefits": "What you may have earned, and how to confirm it.",
    "retirement-income": "Turning pay, pensions and savings into a monthly income.",
    "investment-education": "The ideas behind investing, without the jargon.",
    "financial-planning": "Budgets, reserves, debt and the plan that ties them together.",
    "family-legacy": "Protecting the people who depend on you.",
    "retirement-mistakes": "Common, avoidable errors, and how to avoid them.",
    "life-after-service": "Work, purpose and the transition beyond money.",
  } satisfies Record<ResourceCategoryId, string>,
  glossaryLead:
    "Plain-language definitions. Each is general: how a term applies to you depends on your service and the rules in effect.",
  glossary: [
    {
      term: "Retired pay",
      definition:
        "The monthly payment made to a service member who retires from the military. The amount depends on the retirement system and the member's service history.",
    },
    {
      term: "Retirement system",
      definition:
        "The set of rules that decides how retired pay is calculated. Which one applies depends on when a member entered service and, in some cases, choices they made.",
    },
    {
      term: "Real return",
      definition:
        "An investment's return after inflation. A 6% return with 3% inflation is roughly a 3% real return: the growth in what the money can buy.",
    },
    {
      term: "Diversification",
      definition: "Spreading money across different kinds of investment so that no single one decides the outcome.",
    },
    {
      term: "Emergency reserve",
      definition:
        "Cash set aside for unexpected costs or a gap in income, kept somewhere it can be reached quickly without selling investments.",
    },
    {
      term: "Retirement gap",
      definition: "The difference between what you expect to spend in retirement and the income you expect to receive.",
    },
    {
      term: "Sequence of returns",
      definition:
        "The order in which good and bad years arrive. Losses early in retirement, while withdrawals are being made, do more lasting damage than the same losses later.",
    },
    {
      term: "Beneficiary designation",
      definition:
        "The instruction naming who receives an account or policy when the owner dies. It usually takes precedence over a will, so it needs to be kept current.",
    },
  ],
} as const;

export const aboutCopy = {
  lead: "MISSION 20 is an independent retirement-planning and financial-education platform for service members and their families.",
  sections: [
    {
      heading: "Why MISSION 20 exists",
      body: [
        "Military retirement involves decisions that are hard to reverse, made at a time when a great deal else is changing. The information exists, but it's spread across agencies, written in their language and rarely joined up into a plan.",
        "MISSION 20 puts it in order: what you may have earned, what it means for your income, where the gap is and what to do about it, with the source for every claim.",
      ],
    },
    {
      heading: "Education before products",
      body: [
        "Everything here is education: explanations, questions to ask and tools you run yourself. MISSION 20 doesn't sell investments and doesn't provide individualized investment, tax or legal advice.",
        "Every explanation is written from official sources and reviewed before publication by people with benefits, financial and service backgrounds. Each one shows when it was last reviewed.",
      ],
    },
  ],
  independenceHeading: "Independence",
  teamHeading: "Who is behind MISSION 20",
  doesntHeading: "What MISSION 20 doesn't do",
  doesnt: [
    "Act for, or speak for, any government agency or branch of service.",
    "Recommend specific investments or manage money.",
    "Promise outcomes, returns or benefit amounts.",
    "Ask for your Social Security number, military ID number, passwords or account credentials.",
  ],
} as const;

export const contactCopy = {
  lead: "Tell us where you are in your service and what you'd like to plan. We only ask for what we need to reply.",
  nextHeading: "What happens next",
  next: [
    "We read every message ourselves.",
    "We reply by email within the response time shown on this page.",
    "If a conversation would help, we suggest a time. It's an educational conversation, not individualized investment, tax or legal advice.",
  ],
  form: {
    name: "Your name",
    email: "Email address",
    emailHelp: "We use it only to reply.",
    phone: "Phone number",
    phoneHelp: "Only if you'd prefer a call.",
    background: "Your service",
    backgroundOptions: [
      { value: "active", label: "Active duty" },
      { value: "guard-reserve", label: "Guard or Reserve" },
      { value: "retired-veteran", label: "Retired or veteran" },
      { value: "family", label: "Family member" },
      { value: "other", label: "Other" },
    ],
    timeline: "When do you expect to leave service?",
    timelineOptions: [
      { value: "", label: "Choose one" },
      { value: "over-2-years", label: "More than two years from now" },
      { value: "1-2-years", label: "In one to two years" },
      { value: "under-1-year", label: "Within a year" },
      { value: "left", label: "I've already left" },
      { value: "not-applicable", label: "Doesn't apply to me" },
    ],
    message: "What would you like to plan?",
    messageHelp: "A few sentences is plenty.",
    consent:
      "I understand MISSION 20 provides education, not individualized financial, tax or legal advice, and that a message here isn't an official military application or request.",
    submit: "Send message",
    sending: "Sending",
  },
  privacyHeading: "What we never ask for",
  privacy:
    "Never send your Social Security number, military ID number, passwords, bank or account credentials, or medical details, here or by email. We will never ask for them.",
  errors: {
    name: "Enter your name.",
    email: "Enter an email address like name@example.com.",
    phone: "Enter a phone number using digits, spaces, brackets or dashes.",
    background: "Choose the option that fits best.",
    message: "Tell us briefly what you'd like to plan (at least 10 characters).",
    consent: "Please confirm you've read this.",
    sensitive: "Please remove the number that looks like a Social Security, ID or account number. We never need it.",
    summary: "There's a problem with your message",
  },
  success: {
    heading: "Message sent.",
    body: "Thank you. We'll reply by email. Nothing you sent included sensitive identifiers, and we keep your message only as long as our privacy notice says.",
  },
  unavailable:
    "Messages can't be sent from this preview yet: the contact service isn't connected. Nothing was sent or stored.",
  failed: "Your message couldn't be sent just now. Nothing was stored. Please try again in a few minutes.",
  limited: "You've sent several messages in a short time. Please wait a little before trying again.",
} as const;
