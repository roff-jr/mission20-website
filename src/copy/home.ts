/**
 * Homepage copy deck.
 *
 * Marked `// brief` where the wording was supplied by MISSION 20 and is used
 * verbatim (case adapted to the approved sentence-case setting). Everything
 * else is draft copy written in development: educational, general, and
 * phrased as questions wherever a rule could vary. It must be approved by the
 * benefits, financial and community reviewers before launch.
 *
 * Voice: docs/creative-direction.md §7–8. Lint: npm run check:copy.
 */
import type { CopyReview } from "./review";

export const homeCopyReview: CopyReview = {
  deck: "Homepage",
  requiredRoles: ["benefits", "financial", "community"],
  approvals: [],
};

export const hero = {
  label: "Active service",
  heading: "Your next mission starts before you retire.", // brief
  lead: "Your military career may have an end date. Your financial future shouldn't. Understand your retirement options, organize your benefits and prepare for life beyond service.", // brief
  primary: "Start your mission", // brief
  secondary: "Explore retirement planning", // brief
  panel: {
    title: "Retirement mission", // brief
    status: "Status: preparation", // brief
    rows: [
      { label: "Benefits", state: "review", status: "Review" },
      { label: "Financial plan", state: "pending", status: "Pending" },
      { label: "Investments", state: "pending", status: "Pending" },
      { label: "Retirement", state: "pending", status: "Pending" },
      { label: "Legacy", state: "pending", status: "Pending" },
    ], // brief
  },
} as const;

export const briefing = {
  label: "Briefing",
  heading: "Your retirement is a mission. Plan every stage.", // brief
  lead: "Six stages, from the career you're in to what you leave behind. Choose one to see what it involves, what to ask and what to have ready.",
  questionsHeading: "Questions to answer",
  gatherHeading: "What to have ready",
  stages: [
    {
      id: "service",
      name: "Service", // brief
      title: "Your career is the plan's foundation.",
      text: "Retirement planning starts while you're still serving. What you save, the records you keep and the timing you choose now shape the options you'll have later.",
      questions: [
        "When might you want to leave, and what changes if it's earlier or later?",
        "How much are you saving now, and where?",
        "Where are your service records, and are they complete?",
      ],
      gather: ["Recent pay statements", "Statements for any retirement savings accounts", "Your service dates"],
      link: { label: "Retirement basics", href: "/resources/retirement-basics" },
    },
    {
      id: "eligibility",
      name: "Eligibility", // brief
      title: "Twenty years is a milestone, not a guarantee.", // copy-lint-ignore: a negation, the intended meaning
      text: "Eligibility depends on your component, your service history and the retirement system you serve under. Confirm yours before you plan around it.",
      questions: [
        "Which retirement system applies to you?",
        "Does your component change when retired pay can begin?",
        "What happens to your plan if you leave before you're eligible?",
      ],
      gather: ["Your date of entry and service dates", "Confirmation of your retirement system from official sources"],
      link: { label: "How eligibility is determined", href: "/resources/retirement-basics" },
    },
    {
      id: "benefits",
      name: "Benefits", // brief
      title: "Know the whole picture, not only the pay.",
      text: "Retirement can involve income, healthcare, savings and protections for your family. Each has its own rules, costs and deadlines.",
      questions: [
        "Which benefits may apply to you and your family?",
        "Which decisions have deadlines at or before retirement?",
        "What will each option cost you?",
      ],
      gather: ["Official benefit statements", "Details for your spouse and dependents"],
      link: { label: "Your benefits", href: "/benefits" },
    },
    {
      id: "financial-plan",
      name: "Financial plan", // brief
      title: "Put numbers to it.",
      text: "Compare the income you expect with what you expect to spend, and see what your savings may need to cover, and for how long.",
      questions: [
        "What will you spend each month after service?",
        "Which income can you count on, and from when?",
        "How large is the gap, and for how many years?",
      ],
      gather: ["A realistic monthly budget", "Savings and investment balances"],
      link: { label: "The planning console", href: "/calculator" },
    },
    {
      id: "retirement",
      name: "Retirement", // brief
      title: "Leaving is a period, not a day.",
      text: "Income, healthcare, housing and routine can all change within a few months. The first year deserves its own plan.",
      questions: [
        "What will the first year cost, including the move?",
        "Is there a reserve for any gap between your last pay and new income?",
        "Will you work after service, and from when?",
      ],
      gather: ["Your separation timeline and key dates", "An emergency reserve plan"],
      link: { label: "Retirement planning", href: "/retirement-planning" },
    },
    {
      id: "legacy",
      name: "Legacy", // brief
      title: "Plan beyond yourself.",
      text: "Beneficiaries, survivor decisions and estate documents protect the people who depend on you. Some are easier to get right before you leave than after.",
      questions: [
        "Are your beneficiary designations current on every account?",
        "Which survivor decisions are made at retirement?",
        "Are your will and powers of attorney up to date?",
      ],
      gather: ["Beneficiary designations", "Your will and estate documents"],
      link: { label: "Family and legacy guides", href: "/resources/family-legacy" },
    },
  ],
} as const;

export const vault = {
  number: "01",
  label: "Understand",
  heading: "Know what you've earned.", // brief
  lead: "Retirement decisions can involve more than a monthly income. Understanding the benefits and financial resources relevant to your situation is the first step toward making informed decisions.", // brief
  questionsHeading: "Questions to ask",
  more: "Open the full briefing",
  review: "Pending benefits review",
  drawers: [
    {
      id: "retirement-income",
      title: "Retirement income", // brief
      text: "Retired pay, if you qualify, and any other income you expect: work after service, rental income, a spouse's income or other benefits.",
      questions: [
        "Which retirement system determines your retired pay?",
        "When would payments begin, and do they adjust for inflation?",
        "Which other income will you rely on, and how certain is it?",
      ],
    },
    {
      id: "healthcare",
      title: "Healthcare", // brief
      text: "Coverage can change when you retire, and again later in life. Know which options may apply to you and your family, what they may cost and when decisions are due.",
      questions: [
        "Which coverage options may apply after you leave service?",
        "What will premiums and out-of-pocket costs be?",
        "What changes later in life, and when?",
      ],
    },
    {
      id: "savings",
      title: "Savings", // brief
      text: "The retirement accounts you hold now and how you pay into them, plus the cash reserve that carries you through the transition.",
      questions: [
        "Which retirement accounts do you have, and what happens to them when you leave?",
        "Are you receiving any matching contributions?",
        "How many months of expenses could you cover from cash?",
      ],
    },
    {
      id: "investments",
      title: "Investments", // brief
      text: "How your savings are invested, what that costs and how much risk it carries, now and as you approach the years you'll draw on them.",
      questions: [
        "How is your money invested today, and why?",
        "What are you paying in fees?",
        "How will your approach change as you near retirement?",
      ],
    },
    {
      id: "family",
      title: "Family", // brief
      text: "Protection for the people who depend on you: survivor coverage, insurance, and the documents that let someone act for you.",
      questions: [
        "Which survivor decisions are made at or before retirement?",
        "How will your life insurance change after you leave service?",
        "Who would make decisions for you if you couldn't?",
      ],
    },
    {
      id: "legacy",
      title: "Legacy", // brief
      text: "What you leave behind, and how: beneficiaries, a will, education funding, property and the causes you care about.",
      questions: [
        "Are your beneficiary designations current on every account?",
        "Do you have a will, and does it reflect your life now?",
        "What would you like to fund for the next generation?",
      ],
    },
  ],
} as const;

export const readiness = {
  number: "02",
  label: "Prepare",
  heading: "Are you ready for your next mission?", // brief
  lead: "Readiness isn't one number. It's six things that move on their own: what you'll receive, what you've saved, what you'll spend, how you invest, how you're protected and how much time you have.",
  example: "Example profile. Your own readiness appears after the planning console.",
  cta: "Check my readiness", // brief
  band: "Building",
  factors: [
    { name: "Income", description: "How much of planned spending expected income covers.", score: 0.72 },
    { name: "Savings", description: "Projected savings against what the gap may need.", score: 0.46 },
    { name: "Expenses", description: "How well retirement spending is understood.", score: 0.6 },
    { name: "Investments", description: "How much is being set aside now.", score: 0.52 },
    { name: "Protection", description: "Emergency reserve, insurance and documents.", score: 0.3 },
    { name: "Time", description: "Years left to adjust the plan.", score: 0.8 },
  ],
} as const;

export const planConsole = {
  number: "03",
  label: "Plan",
  eyebrowName: "Retirement planning console", // brief
  heading: "Put numbers to the plan.",
  lead: "Seven questions, each with the reason it's asked. Your answers stay on this device.",
  steps: [
    "Your age",
    "Years of service",
    "Target retirement age",
    "Current savings",
    "Monthly expenses",
    "Expected retirement income",
    "Current investment contributions",
  ], // brief
  firstQuestion: "How old are you today?",
  why: "Why we ask: your age sets the clock. It decides how long your savings have to grow, and how long they may need to last.",
  continue: "Continue",
  error: "Enter your age as a whole number between 17 and 75.",
} as const;

export const gap = {
  label: "The question",
  question: "Your retirement plan should answer one important question:", // brief
  heading: "How will your money support the life you want after service?", // brief
  note: "Example figures. Run your own numbers to see yours.",
  cta: "Explore my retirement strategy", // brief
  example: {
    expenses: 5200,
    income: [
      { label: "Military retired pay", value: 2850 },
      { label: "Other income", value: 1200 },
    ],
  },
} as const;

export const invest = {
  number: "04",
  label: "Invest",
  heading: "Make your money work with your mission.", // brief
  lead: "A simple way to think about money across a career and the years after it. Four stages, each with one job.",
  questionsHeading: "Questions to ask",
  cta: "Investment planning",
  stages: [
    {
      id: "protect",
      name: "Protect", // brief
      text: "Emergency reserves, insurance and risk management.", // brief
      questions: [
        "How many months of expenses could you cover if income stopped?",
        "What would happen to your family if you couldn't work?",
        "Which risks would you rather insure than carry yourself?",
      ],
    },
    {
      id: "grow",
      name: "Grow", // brief
      text: "Long-term diversified investing and retirement savings.", // brief
      questions: [
        "How much are you setting aside each month?",
        "Is your money spread across different kinds of investment?",
        "Does the mix match how long it is until you'll need it?",
      ],
    },
    {
      id: "preserve",
      name: "Preserve", // brief
      text: "Managing risk, taxes, fees and long-term purchasing power.", // brief
      questions: [
        "What are you paying in fees, all in?",
        "How will taxes affect what you keep?",
        "Will your plan keep pace with rising prices?",
      ],
    },
    {
      id: "distribute",
      name: "Distribute", // brief
      text: "Planning how retirement assets may support spending and income needs.", // brief
      questions: [
        "In what order will you draw on different accounts?",
        "How much could you withdraw each year without running short?",
        "Which income is fixed, and which depends on markets?",
      ],
    },
  ],
} as const;

export const threshold = {
  number: "05",
  label: "Retire",
  line: "Retirement isn't the end of your mission.", // brief
  statement: "It's the beginning of your next one.", // brief
  intro:
    "The habits that served you in uniform still apply: prepare early, know the terrain, keep a reserve. What changes is the mission. Some of the next ones:",
  missions: [
    {
      name: "Family",
      text: "Time you couldn't always give before. Plan for the costs of being present: moves, schooling, care.",
    },
    {
      name: "Home",
      text: "Where you settle affects your costs, your taxes and your access to benefits. Decide with the numbers in front of you.",
    },
    {
      name: "Travel",
      text: "The trips you postponed. Build them into the budget so they don't come out of the reserve.",
    },
    { name: "Business", text: "The habits that ran a unit can run a company. Plan the runway before the launch." },
    {
      name: "Education",
      text: "Education benefits may apply to you or, in some cases, your family. Check eligibility and deadlines before you plan around them.",
    },
    {
      name: "Health",
      text: "Coverage, costs and the decisions that come with age. Planning early keeps more options open.",
    },
    {
      name: "Community",
      text: "Service doesn't stop with the uniform. Volunteering, mentoring and public roles can shape the plan too.",
    },
    { name: "Legacy", text: "What you build now can outlast you." },
  ],
} as const;

export const legacy = {
  number: "06",
  label: "Next mission",
  heading: "Build for what comes after you.", // brief
  lead: "A retirement plan can reach beyond your own lifetime. It's worth deciding, while there's time, who and what it should support.",
  topics: [
    {
      name: "Family",
      text: "Survivor coverage, insurance and beneficiaries decide who is protected and how. Some of these decisions are made at or before retirement and can be hard to change later.",
    },
    {
      name: "Education",
      text: "Funding education for children or grandchildren takes years. Starting early changes what's possible.",
    },
    {
      name: "Property",
      text: "A home can be shelter, savings and an inheritance at once. Decide which it's meant to be.",
    },
    { name: "Business", text: "If you build a business, plan for who runs it, or buys it, after you." },
    { name: "Charitable goals", text: "Causes you care about can be part of the plan, during your life or after it." },
    {
      name: "Future generations",
      text: "Write it down. A will, powers of attorney and a clear list of accounts spare your family the guesswork.",
    },
  ],
  link: "Read the family and legacy guides",
} as const;

export const debrief = {
  label: "Debrief",
  panel: {
    title: "Mission status", // brief
    rows: [
      { label: "Service", state: "complete", status: "Complete" },
      { label: "Benefits", state: "complete", status: "Reviewed" },
      { label: "Plan", state: "ready", status: "Ready" },
      { label: "Future", state: "ahead", status: "Ahead" },
    ], // brief
  },
  statement: "Your next mission starts now.", // brief
  primary: "Start your retirement journey", // brief
  secondary: "Speak with a retirement specialist", // brief
} as const;

/** Journey sections in order, for the phase rail. */
export const journey = [
  { id: "service", label: "Service" },
  { id: "briefing", label: "Briefing" },
  { id: "understand", label: "Understand", number: "01" },
  { id: "prepare", label: "Prepare", number: "02" },
  { id: "plan", label: "Plan", number: "03" },
  { id: "invest", label: "Invest", number: "04" },
  { id: "retire", label: "Retire", number: "05" },
  { id: "next-mission", label: "Next mission", number: "06" },
  { id: "debrief", label: "Debrief" },
] as const;
