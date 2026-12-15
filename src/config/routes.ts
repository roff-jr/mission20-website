/** Route registry for site metadata, navigation and sitemap generation. */
import type { ChangeFrequency } from "@/lib/seo/types";

export type RouteDef = {
  path: string;
  label: string;
  title: string;
  absoluteTitle?: string;
  metaTitle?: string;
  description: string;
  navLabel?: string;
  indexable: boolean;
  changeFrequency: ChangeFrequency;
  priority: number;
  plan: readonly string[];
  phase: string;
};

export const routes = {
  home: {
    path: "/",
    label: "MISSION 20",
    title: "Your loved ones deserve a way home.",
    absoluteTitle: "MISSION 20 · Military retirement and legal assistance consultancy",
    description:
      "Independent consultancy helping U.S. service members and families navigate retirement, leave, benefits, medical separation and related procedures.",
    indexable: true,
    changeFrequency: "monthly",
    priority: 1,
    plan: [
      "Consultancy overview",
      "Six assistance areas",
      "How it works",
      "About MISSION 20",
      "Frequently asked questions",
      "Direct email contact",
    ],
    phase: "Consultancy",
  },
  benefits: {
    path: "/benefits",
    label: "BENEFITS",
    navLabel: "Benefits",
    title: "Military benefits guidance",
    description:
      "Legacy benefits information retained for existing links. Contact MISSION 20 for current consultancy services.",
    indexable: false,
    changeFrequency: "monthly",
    priority: 0.7,
    plan: ["General benefits information and official sources"],
    phase: "Consultancy",
  },
  retirementPlanning: {
    path: "/retirement-planning",
    label: "RETIREMENT",
    navLabel: "Retirement",
    title: "Military retirement assistance",
    description:
      "Legacy retirement-planning content retained for existing links. Contact MISSION 20 for current consultancy services.",
    indexable: false,
    changeFrequency: "monthly",
    priority: 0.8,
    plan: ["Retirement guidance and official sources"],
    phase: "Consultancy",
  },
  investmentPlanning: {
    path: "/investment-planning",
    label: "INVESTMENT PLANNING",
    title: "Investment planning",
    description: "Legacy educational material retained for existing links.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Legacy route"],
    phase: "Legacy",
  },
  calculator: {
    path: "/calculator",
    label: "CALCULATOR",
    title: "Retirement calculator",
    description:
      "Legacy calculator page retained for existing links; it is not part of the current consultancy service.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Legacy route"],
    phase: "Legacy",
  },
  calculatorReport: {
    path: "/calculator/report",
    label: "REPORT",
    title: "Retirement report",
    description:
      "Legacy retirement report retained for existing links; it is not part of the current consultancy service.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Legacy route"],
    phase: "Legacy",
  },
  resources: {
    path: "/resources",
    label: "RESOURCES",
    navLabel: "Resources",
    title: "Military resources",
    description: "General military retirement and benefits resources.",
    indexable: false,
    changeFrequency: "monthly",
    priority: 0,
    plan: ["Legacy resources"],
    phase: "Legacy",
  },
  glossary: {
    path: "/resources/glossary",
    label: "GLOSSARY",
    title: "Military glossary",
    description: "Plain-language military retirement and benefits terminology.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Legacy glossary"],
    phase: "Legacy",
  },
  about: {
    path: "/about",
    label: "ABOUT",
    navLabel: "About",
    title: "About MISSION 20",
    description: "Learn about MISSION 20, an independent military retirement and legal assistance consultancy.",
    indexable: true,
    changeFrequency: "yearly",
    priority: 0.7,
    plan: ["Mission and purpose", "Consultancy scope", "Attorney coordination", "Independence"],
    phase: "Consultancy",
  },
  contact: {
    path: "/contact",
    label: "CONTACT",
    navLabel: "Contact",
    title: "Contact MISSION 20",
    description:
      "Email MISSION 20 to ask about military retirement, leave, benefits, medical separation or legal coordination.",
    indexable: true,
    changeFrequency: "yearly",
    priority: 0.8,
    plan: ["Direct email contact", "Privacy and sensitive information guidance", "What happens next"],
    phase: "Consultancy",
  },
  methodology: {
    path: "/methodology",
    label: "HOW IT WORKS",
    title: "How MISSION 20 works",
    description: "Understand the MISSION 20 inquiry and support process.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Initial email", "Inquiry review", "Next steps"],
    phase: "Consultancy",
  },
  system: {
    path: "/system",
    label: "DESIGN SYSTEM",
    title: "MISSION 20 design system",
    description: "Internal preview-only reference for the MISSION 20 design system and interface components.",
    indexable: false,
    changeFrequency: "yearly",
    priority: 0,
    plan: ["Internal reference"],
    phase: "Internal",
  },
} as const satisfies Record<string, RouteDef>;

export type RouteKey = keyof typeof routes;

export const primaryNav = [
  { path: "/#services", label: "SERVICES", navLabel: "Services" },
  { path: "/#how-it-works", label: "HOW IT WORKS", navLabel: "How it works" },
  routes.about,
  routes.contact,
] as const;

export const legalDocs = [
  {
    slug: "disclosures",
    label: "DISCLOSURES",
    title: "Disclosures",
    description: "MISSION 20's independence, consultancy scope and legal-service boundaries.",
  },
  {
    slug: "privacy",
    label: "PRIVACY",
    title: "Privacy",
    description: "How MISSION 20 handles information shared in an initial email inquiry.",
  },
  {
    slug: "terms",
    label: "TERMS",
    title: "Terms of use",
    description: "Terms and limitations for using the MISSION 20 website and consultancy information.",
  },
  {
    slug: "accessibility",
    label: "ACCESSIBILITY",
    title: "Accessibility",
    description: "Accessibility information and how to report a website issue.",
  },
] as const;

export type LegalDocSlug = (typeof legalDocs)[number]["slug"];
