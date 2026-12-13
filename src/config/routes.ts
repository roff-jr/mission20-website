/**
 * Route registry: one place for every page's path, title, description,
 * navigation label and indexing rule. Navigation, metadata, the sitemap and
 * route stubs all read from here.
 *
 * Titles and descriptions are written for people first. Titles use sentence
 * case and get " · MISSION 20" appended by the metadata template.
 */
import type { ChangeFrequency } from "@/lib/seo/types";

export type RouteDef = {
  path: string;
  /** Short uppercase label for the margin log and navigation metadata. */
  label: string;
  /** Page title (sentence case). */
  title: string;
  /** Used verbatim instead of the "· MISSION 20" template, for the home page. */
  absoluteTitle?: string;
  /** Browser-tab and search title when it should differ from the page heading. */
  metaTitle?: string;
  description: string;
  /** Label in the primary navigation, if the page appears there. */
  navLabel?: string;
  indexable: boolean;
  changeFrequency: ChangeFrequency;
  priority: number;
  /** What the finished page will contain. Shown on the stub until it is built. */
  plan: readonly string[];
  /** Implementation phase that builds the page. */
  phase: string;
};

export const routes = {
  home: {
    path: "/",
    label: "ACTIVE SERVICE",
    title: "Your next mission starts before you retire.",
    absoluteTitle: "MISSION 20 — Retirement planning for life after military service",
    description:
      "Independent retirement-planning education for service members. Understand your retirement options, organize your benefits and prepare for life beyond service.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 1,
    plan: [
      "Hero and mission panel (service)",
      "The six-stage mission timeline (briefing)",
      "The benefits vault (understand)",
      "Retirement readiness (prepare)",
      "The planning console and the retirement gap (plan)",
      "Protect, grow, preserve, distribute (invest)",
      "The threshold and life after service (retire)",
      "Legacy (next mission)",
      "Mission status (debrief)",
    ],
    phase: "03–05",
  },
  benefits: {
    path: "/benefits",
    label: "YOUR BENEFITS",
    navLabel: "Your Benefits",
    title: "Know what you've earned.",
    metaTitle: "Your benefits: know what you've earned",
    description:
      "Plain-language, source-referenced explanations of retirement income, healthcare, savings, investments, family and legacy considerations for service members.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.9,
    plan: [
      "Configuration: component and retirement system",
      "The vault: six categories as map-cabinet drawers",
      "Source, review date and jurisdiction on every entry",
    ],
    phase: "07",
  },
  retirementPlanning: {
    path: "/retirement-planning",
    label: "RETIREMENT PLANNING",
    navLabel: "Retirement Planning",
    title: "Your retirement is a mission. Plan every stage.",
    metaTitle: "Military retirement planning, stage by stage",
    description:
      "Plan every stage of military retirement, from eligibility and benefits to a financial plan and life after service.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.9,
    plan: [
      "The six-stage timeline in depth",
      "Retirement readiness: six factors",
      "The retirement gap explained",
      "Checklists by time to separation",
    ],
    phase: "07",
  },
  investmentPlanning: {
    path: "/investment-planning",
    label: "INVESTMENT PLANNING",
    navLabel: "Investment Planning",
    title: "Make your money work with your mission.",
    metaTitle: "Investment planning for service members",
    description:
      "Protect, grow, preserve, distribute: a simple way to think about money across a career in service and the years after it. Education, not individualized advice.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.8,
    plan: [
      "Protect: emergency reserves, insurance and risk management",
      "Grow: long-term diversified investing and retirement savings",
      "Preserve: risk, taxes, fees and purchasing power",
      "Distribute: how assets may support spending and income",
    ],
    phase: "07",
  },
  calculator: {
    path: "/calculator",
    label: "PLANNING CONSOLE",
    navLabel: "Calculator",
    title: "Retirement planning console",
    description: "A guided, educational retirement projection in seven steps. Your numbers stay on your device.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.9,
    plan: [
      "Seven guided steps, each explaining why it asks",
      "Optional protection check for the readiness estimate",
      "Assumptions you can see and change",
      "Generate my retirement report",
    ],
    phase: "06",
  },
  calculatorReport: {
    path: "/calculator/report",
    label: "RETIREMENT REPORT",
    title: "Your retirement report",
    description: "Your illustrative retirement report, generated on your device.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: [
      "Inputs and assumptions",
      "The gap, readiness and projection ranges",
      "What isn't modelled",
      "Disclaimers, print and clear my numbers",
    ],
    phase: "06",
  },
  resources: {
    path: "/resources",
    label: "RESOURCES",
    navLabel: "Resources",
    title: "Resources",
    description:
      "Retirement guides, checklists and explainers for service members, each with its sources, jurisdiction and review date.",
    indexable: true,
    changeFrequency: "weekly",
    priority: 0.8,
    plan: [
      "Search and filters (category, retirement system, component, format)",
      "Eight categories",
      "Index entries with code, update date and source count",
    ],
    phase: "07",
  },
  glossary: {
    path: "/resources/glossary",
    label: "GLOSSARY",
    title: "Glossary",
    description: "Plain-language definitions of military retirement and financial-planning terms.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.5,
    plan: ["Terms with definitions, sources and review dates"],
    phase: "07",
  },
  family: {
    path: "/family",
    label: "FAMILY ASSISTANCE",
    navLabel: "Family Assistance",
    title: "When duty keeps families apart, understanding the right procedures matters.",
    metaTitle: "Military family assistance",
    description:
      "Free, independent guidance for military families: emergency leave through the Red Cross, early retirement, separation and transition, and what to have ready.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.9,
    plan: ["Emergency route to the Red Cross", "Four kinds of help", "Who decides what", "What we do and never do"],
    phase: "F1",
  },
  familyEmergencyLeave: {
    path: "/family/emergency-leave",
    label: "EMERGENCY LEAVE",
    title: "Emergency leave starts with the Red Cross.",
    metaTitle: "Emergency leave for military families",
    description:
      "How a Red Cross emergency message reaches a service member's command, what to have ready when you call and who decides on emergency leave.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.8,
    plan: ["The steps in order", "The rules behind the decision", "Emergency travel costs", "Where MISSION 20 fits"],
    phase: "F1",
  },
  familyEarlyRetirement: {
    path: "/family/early-retirement",
    label: "EARLY RETIREMENT",
    title: "Leaving early: what's possible, and who decides.",
    metaTitle: "Early retirement and separation, for military families",
    description:
      "Regular retirement, the early-retirement authority, separation and medical retirement compared, with the official sources and the questions to ask.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["Consent", "How service can end", "What a family can do", "Questions for the personnel office"],
    phase: "F1",
  },
  familyTransition: {
    path: "/family/separation-and-transition",
    label: "SEPARATION AND TRANSITION",
    title: "Leaving the military is a family move.",
    metaTitle: "Separation and transition, for military families",
    description:
      "The transition deadlines, the Survivor Benefit Plan decision a spouse signs, and where healthcare, retired pay and VA claims fit.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["Deadlines", "Decisions the family shares", "Where MISSION 20 fits"],
    phase: "F1",
  },
  familyDocuments: {
    path: "/family/documents",
    label: "FAMILY DOCUMENTS",
    title: "Have it ready before you need it.",
    metaTitle: "Family documentation checklists",
    description:
      "Seven printable checklists for military families, from the details the Red Cross asks for to powers of attorney. Nothing to type, nothing sent.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["Seven checklists with progress kept on this device"],
    phase: "F1",
  },
  familyScams: {
    path: "/family/scam-awareness",
    label: "SCAM AWARENESS",
    title: "Nobody pays to bring a service member home.",
    metaTitle: "Scams that target military families",
    description:
      "How military romance and emergency-leave scams work, how to check, where to report them and how to recognize MISSION 20.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["Facts that stop most scams", "How to check", "Where to report"],
    phase: "F1",
  },
  familyRequest: {
    path: "/family/request",
    label: "REQUEST ASSISTANCE",
    title: "Request family assistance",
    description:
      "Ask MISSION 20 about emergency leave, early retirement, separation or family paperwork. Free, with a reply within two weeks. Emergencies go to the Red Cross.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["Emergency route", "Question by the contact form", "Before you write"],
    phase: "F1",
  },
  about: {
    path: "/about",
    label: "ABOUT",
    navLabel: "About",
    title: "About MISSION 20",
    description:
      "Why MISSION 20 exists, how it works and what it does and doesn't do. An independent retirement-planning and financial-education platform.",
    indexable: true,
    changeFrequency: "yearly",
    priority: 0.6,
    plan: [
      "Why MISSION 20 exists",
      "Philosophy: education before products",
      "Independence and how MISSION 20 is paid",
      "Team (supplied information only)",
    ],
    phase: "07",
  },
  contact: {
    path: "/contact",
    label: "CONTACT",
    title: "Begin the conversation",
    description:
      "Tell us where you are in your service and what you'd like to plan. We only ask for what we need to reply.",
    indexable: true,
    changeFrequency: "yearly",
    priority: 0.6,
    plan: [
      "What happens next",
      "Short form: name, email, optional phone, background, timeline, message",
      "Privacy note: what we never ask for",
    ],
    phase: "07",
  },
  methodology: {
    path: "/methodology",
    label: "METHODOLOGY",
    title: "How the planning console works",
    description:
      "The inputs, assumptions, formulas and limits behind the MISSION 20 planning console and readiness estimate.",
    indexable: true,
    changeFrequency: "yearly",
    priority: 0.5,
    plan: ["Inputs", "Assumptions", "Calculations", "Readiness rules", "What isn't modelled", "Review status"],
    phase: "06",
  },
  system: {
    path: "/system",
    label: "DESIGN SYSTEM",
    title: "MISSION 20 design system",
    description:
      "The living reference for the MISSION 20 visual language: logo, colour, type, grid, components, motion and the room. Preview deployments only.",
    indexable: false,
    changeFrequency: "monthly",
    priority: 0,
    plan: ["Living reference"],
    phase: "02",
  },
} as const satisfies Record<string, RouteDef>;

export type RouteKey = keyof typeof routes;

/**
 * Primary navigation, in the order given in the brief. Family Assistance
 * took About's place (approved 13 DEC 2026); About is in the menu's
 * secondary links and the footer.
 */
export const primaryNav = [
  routes.benefits,
  routes.retirementPlanning,
  routes.investmentPlanning,
  routes.calculator,
  routes.resources,
  routes.family,
] as const;

/** Header action by section: the family pages get their own. */
export const sectionCtas = [
  { under: routes.family.path, href: routes.familyRequest.path, label: "Get family assistance" },
] as const;

export const defaultCta = { href: routes.calculator.path, label: "Start your mission" } as const;

/** Legal documents served at /legal/[doc]. */
export const legalDocs = [
  {
    slug: "disclosures",
    label: "DISCLOSURES",
    title: "Disclosures",
    description: "Independence, scope of service and the limits of the education MISSION 20 provides.",
  },
  {
    slug: "privacy",
    label: "PRIVACY",
    title: "Privacy",
    description: "What MISSION 20 collects, why, how long it is kept and what it never asks for.",
  },
  {
    slug: "terms",
    label: "TERMS",
    title: "Terms of use",
    description: "The terms that apply when you use the MISSION 20 website and tools.",
  },
  {
    slug: "accessibility",
    label: "ACCESSIBILITY",
    title: "Accessibility",
    description: "How MISSION 20 is built to be accessible, and how to tell us when something doesn't work for you.",
  },
] as const;

export type LegalDocSlug = (typeof legalDocs)[number]["slug"];
