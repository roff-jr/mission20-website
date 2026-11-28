import type { CopyReview } from "./review";

/**
 * Copy for the planning console, its report and the methodology page.
 * `// brief` marks wording supplied by MISSION 20. Everything here needs the
 * financial and benefits reviewers' approval before launch.
 */
export const calculatorCopyReview: CopyReview = {
  deck: "Planning console, report and methodology",
  requiredRoles: ["benefits", "financial"],
  approvals: [],
};

export type StepField = {
  key:
    | "age"
    | "yearsOfService"
    | "retirementAge"
    | "savings"
    | "monthlyExpenses"
    | "monthlyRetiredPay"
    | "monthlyOtherIncome"
    | "monthlyContribution";
  label: string;
  kind: "years" | "money";
  suffix?: string;
  error: string;
};

export type Step = { name: string; question: string; why: string; fields: readonly StepField[] };

export const consoleCopy = {
  label: "Planning console", // brief
  heading: "Put numbers to the plan.",
  lead: "Seven questions, each with the reason it's asked. Your answers stay in this browser tab: they aren't sent anywhere, and closing the tab clears them.",
  stepOf: (n: number, total: number) => `Question ${n} of ${total}`,
  back: "Back",
  continue: "Continue",
  seeResults: "See my plan",
  steps: [
    {
      name: "Your age", // brief
      question: "How old are you today?",
      why: "Your age sets the clock. It decides how long your savings have to grow, and how long they may need to last.",
      fields: [
        {
          key: "age",
          label: "Age",
          kind: "years",
          suffix: "years",
          error: "Enter your age as a whole number between 17 and 75.",
        },
      ],
    },
    {
      name: "Years of service", // brief
      question: "How many years of service do you have so far?",
      why: "Your service history affects which retirement rules may apply to you. The console doesn't calculate retired pay from it; you'll enter that amount from your official estimate.",
      fields: [
        {
          key: "yearsOfService",
          label: "Years of service",
          kind: "years",
          suffix: "years",
          error: "Enter whole years between 0 and 45.",
        },
      ],
    },
    {
      name: "Target retirement age", // brief
      question: "At what age do you plan to stop working full time?",
      why: "Until then, your savings can still grow. After it, they may need to cover any gap between income and spending. If you plan a second career after service, use the age you expect it to end.",
      fields: [
        {
          key: "retirementAge",
          label: "Planned retirement age",
          kind: "years",
          suffix: "years",
          error: "Enter an age from your current age up to 80.",
        },
      ],
    },
    {
      name: "Current savings", // brief
      question: "How much have you saved for retirement so far?",
      why: "Include retirement accounts such as the Thrift Savings Plan and IRAs. Leave out your home and your emergency fund.",
      fields: [
        { key: "savings", label: "Retirement savings", kind: "money", error: "Enter an amount in dollars, or 0." },
      ],
    },
    {
      name: "Monthly expenses", // brief
      question: "What do you expect to spend each month in retirement?",
      why: "In today's dollars. What you spend now is a fair starting point: some costs change, some stop and some begin.",
      fields: [
        {
          key: "monthlyExpenses",
          label: "Monthly spending in retirement",
          kind: "money",
          suffix: "per month",
          error: "Enter an amount in dollars, or 0.",
        },
      ],
    },
    {
      name: "Expected retirement income", // brief
      question: "What monthly income do you expect in retirement?",
      why: "Use official estimates where you have them. The console doesn't calculate military retired pay: it depends on your retirement system and service history, and the rules can change. Enter 0 for anything that doesn't apply.",
      fields: [
        {
          key: "monthlyRetiredPay",
          label: "Military retired pay, from your official estimate",
          kind: "money",
          suffix: "per month",
          error: "Enter an amount in dollars, or 0.",
        },
        {
          key: "monthlyOtherIncome",
          label: "Other income (for example Social Security, another pension, part-time work)",
          kind: "money",
          suffix: "per month",
          error: "Enter an amount in dollars, or 0.",
        },
      ],
    },
    {
      name: "Current investment contributions", // brief
      question: "How much do you put toward retirement each month?",
      why: "Include your own contributions and any matching. Your savings grow by this much each year until you retire.",
      fields: [
        {
          key: "monthlyContribution",
          label: "Monthly retirement contributions",
          kind: "money",
          suffix: "per month",
          error: "Enter an amount in dollars, or 0.",
        },
      ],
    },
  ] satisfies readonly Step[],

  protection: {
    label: "Optional",
    heading: "Protection check",
    lead: "Four quick questions that complete the readiness estimate. Skip them if you prefer; the rest of the plan doesn't depend on them.",
    emergency: {
      label: "How many months of expenses could your emergency savings cover?",
      error: "Enter a number of months between 0 and 60.",
    },
    insurance: { legend: "Do you have life insurance that would continue after you leave service?" },
    estate: { legend: "Do you have a current will and other estate documents?" },
    budget: { legend: "Is your retirement spending figure based on a budget?" },
    yesNo: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "unsure", label: "Not sure" },
    ],
    budgetOptions: [
      { value: "yes", label: "Yes" },
      { value: "rough", label: "A rough one" },
      { value: "no", label: "No" },
    ],
    save: "Add to my estimate",
    skip: "Skip",
  },

  results: {
    label: "Your plan",
    heading: "Your plan, in today's dollars.",
    gapHeading: "The monthly gap",
    gapNone: "Your expected income covers the spending you entered. Savings are then a reserve, not a necessity.",
    gapSome: (gap: string) => `Your expected income leaves about ${gap} a month to come from savings.`,
    rangeHeading: "How long savings could cover it",
    rangeAssumptions: (low: string, base: string, high: string, horizon: number) =>
      `Returns after inflation of ${low}, ${base} and ${high} a year; tested to age ${horizon}. Taxes and fees aren't modelled.`,
    readinessHeading: "Readiness",
    readinessNote: "Answer the protection check to include protection and expenses.",
    assumptionsHeading: "Assumptions",
    assumptionsLead: "Change these to see how sensitive the plan is to them. They apply to this tab only.",
    returnLabels: ["Lower returns", "Base case", "Higher returns"] as const,
    returnSuffix: "% a year, after inflation",
    horizonLabel: "Test the plan to age",
    returnError: "Enter a percentage between −5 and 12.",
    horizonError: "Enter an age between 70 and 105.",
    resetAssumptions: "Reset assumptions",
    notModelledHeading: "What this doesn't include",
    notModelled: [
      "Taxes on withdrawals, retired pay or other income.",
      "Investment fees and account costs.",
      "Changes in healthcare costs, or the cost of long-term care.",
      "Cost-of-living adjustments that differ from inflation.",
      "The order in which good and bad years arrive.",
      "Survivor benefits, disability compensation and their interactions with retired pay.",
      "When you choose to start Social Security, and how that changes it.",
    ],
    report: "Generate my retirement report", // brief
    edit: "Change my answers",
    protect: "Add the protection check",
    clear: "Clear my numbers",
    methodology: "How the console works",
  },

  report: {
    label: "Retirement report",
    heading: "Your retirement report",
    lead: "Generated in this browser from the answers you gave. Nothing was sent anywhere.",
    empty: "There's nothing to report yet. Answer the seven questions in the planning console first.",
    toConsole: "Open the planning console",
    prepared: "Prepared",
    basis: "Basis",
    basisValue: "Your answers",
    status: "Status",
    statusValue: "Illustrative",
    inputsHeading: "Your answers",
    print: "Print or save as PDF",
    clear: "Clear my numbers",
    cleared: "Your numbers have been cleared from this tab.",
  },
} as const;

export const methodologyCopy = {
  label: "Methodology",
  heading: "How the planning console works",
  lead: "Every rule the console uses, in plain words. The arithmetic is simple on purpose: you should be able to check it.",
  sections: [
    {
      heading: "Inputs",
      body: [
        "Seven answers: your age, years of service, planned retirement age, retirement savings, monthly spending in retirement, expected monthly income and monthly retirement contributions. An optional protection check adds four more.",
        "Retired pay is never calculated. You enter it from your own official estimate, because it depends on your retirement system, your service history and rules that change.",
      ],
    },
    {
      heading: "Assumptions",
      body: [
        "Everything is in today's dollars. Returns are 'real' returns, after inflation, so no separate inflation figure is needed.",
        "Three scenarios run side by side: lower, base and higher returns (2%, 4% and 6% a year to start with). You can change them, and the age the plan is tested to (95 to start with), in the console.",
      ],
    },
    {
      heading: "Calculations",
      body: [
        "Until your planned retirement age, savings grow each year by the return and by twelve months of contributions: next year's balance = this year's balance × (1 + return) + 12 × monthly contribution.",
        "The monthly gap is your planned spending minus your expected income, or zero if income covers spending.",
        "From your retirement age, savings grow by the return and pay twelve months of the gap each year: next year's balance = this year's balance × (1 + return) − 12 × monthly gap. A balance never goes below zero; the age at which it reaches zero is shown in words.",
      ],
    },
    {
      heading: "Readiness rules",
      body: [
        "Six factors, each scored from 0 to 1 and shown only as a word: Limited (below 0.35), Developing (below 0.6), Solid (below 0.85) or Strong.",
        "Income: expected income divided by planned spending. Savings: base-case savings at retirement divided by the amount that would fund the gap to the tested age. Investments: monthly contributions against 15% of planned monthly spending. Time: 0.15 plus one tenth for each year before retirement. Protection: the average of emergency reserve (six months counts as full), life insurance and estate documents. Expenses: whether your spending figure comes from a budget.",
        "These are the console's own educational rules, chosen to be simple and visible. They are not a validated financial assessment.",
      ],
    },
    {
      heading: "What isn't modelled",
      body: [
        "Taxes, fees, healthcare and long-term care costs, cost-of-living adjustments that differ from inflation, the order of good and bad years, survivor benefits and disability compensation, and Social Security timing.",
      ],
    },
    {
      heading: "Your data",
      body: [
        "Your answers are kept in this browser tab's session storage and nowhere else. They are never put in a web address, sent to MISSION 20 or used for analytics. Closing the tab, or choosing 'Clear my numbers', removes them.",
      ],
    },
  ],
  review: "Review status",
} as const;
