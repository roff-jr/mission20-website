import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.home);

const email = "o20mission@outlook.com";

const services = [
  {
    number: "01",
    title: "Early military retirement",
    description:
      "Understand potential retirement pathways, eligibility considerations, timelines and the records that may be relevant to a request. Every case depends on the member's service, circumstances and applicable rules.",
    subject: "Early Military Retirement Assistance Inquiry",
  },
  {
    number: "02",
    title: "Military leave guidance",
    description:
      "Get help understanding emergency, humanitarian and compassionate leave procedures, what information may be needed, and how a request is normally presented through official channels.",
    subject: "Military Leave Assistance Inquiry",
  },
  {
    number: "03",
    title: "Military benefits guidance",
    description:
      "Navigate questions about retirement-related benefits, family entitlements, survivor considerations and the official offices or resources that can confirm what may apply.",
    subject: "Military Benefits Assistance Inquiry",
  },
  {
    number: "04",
    title: "Medical separation guidance",
    description:
      "Understand the broad administrative steps that may apply when a medical condition affects continued service, including questions to raise with the appropriate military medical and legal professionals.",
    subject: "Medical Separation Assistance Inquiry",
  },
  {
    number: "05",
    title: "Legal coordination",
    description:
      "When a matter calls for legal advice or representation, we can help coordinate an introduction to an appropriately licensed attorney, subject to the attorney's review and engagement terms.",
    subject: "Legal Assistance Inquiry",
  },
  {
    number: "06",
    title: "Family emergency support",
    description:
      "Help families understand which lawful administrative options may be relevant during serious family, medical or personal emergencies, and how to prepare for the proper review process.",
    subject: "Family Emergency Assistance Inquiry",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what is happening",
    text: "Choose the area that best describes your situation and email our team. You do not need to complete a long application to begin.",
  },
  {
    number: "02",
    title: "We review your inquiry",
    text: "Our team considers the information you choose to share and responds with an explanation of possible next steps, relevant procedures and whether attorney involvement may be appropriate.",
  },
  {
    number: "03",
    title: "Understand your next steps",
    text: "If you decide to proceed, we explain the support available, any engagement terms and the appropriate official channels. You remain in control of your decisions.",
  },
];

const faqs = [
  {
    question: "Can a spouse or family member contact MISSION 20?",
    answer:
      "Yes. A spouse, relative, friend or other loved one can contact us to understand general options and procedures. However, a family member cannot make an official military decision for a service member. The member's participation, consent where required and the proper military approval process remain essential.",
  },
  {
    question: "Can MISSION 20 guarantee early retirement or military leave?",
    answer:
      "No. Retirement, leave, medical separation and benefits decisions are made by the appropriate military authorities under applicable rules. We do not promise approvals or outcomes, and we do not bypass command or official procedures.",
  },
  {
    question: "Does MISSION 20 provide legal representation?",
    answer:
      "MISSION 20 is a consultancy, not a law firm. When legal advice or representation is needed, we can coordinate with an appropriately licensed independent attorney. Any attorney-client relationship is formed directly with that attorney under a separate engagement.",
  },
  {
    question: "Should I email military or medical documents?",
    answer:
      "No. Please do not send Social Security numbers, military identification numbers, medical records, passwords, account details or sensitive service documents in your first email. We will explain whether anything further is needed and how it can be shared securely.",
  },
];

function emailHref(subject: string) {
  const body =
    "Hello MISSION 20,\n\nI would like to ask about the following matter. Please let me know the appropriate next steps.\n\nThank you.";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="type-label text-gold">{children}</p>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="mission-hero relative isolate overflow-hidden">
        <div className="mission-hero__glow" aria-hidden="true" />
        <div className="mission-hero__inner page-grid">
          <div className="mission-hero__copy col-span-full lg:col-span-10">
            <div className="mission-kicker"><span className="mission-kicker__line" /> Independent military retirement &amp; legal assistance consultancy</div>
            <h1 className="mission-hero__title mt-7 text-balance">
              Your loved ones deserve <em>a way home.</em>
            </h1>
            <p className="mission-hero__lead mt-8 max-w-(--measure-lead)">
              Clear, considered guidance for U.S. service members and the families who stand beside them. Understand the process, know your options and take the next step with confidence.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a href={emailHref("General MISSION 20 Inquiry")} className="mission-button mission-button--gold">
                Speak with our team <span aria-hidden="true">↗</span>
              </a>
              <a href="#services" className="mission-button mission-button--outline">
                Explore our services <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="mission-hero__assurance">
              <span className="mission-hero__assurance-mark" aria-hidden="true">✦</span>
              <span>Independent guidance. Clear process. Human support.</span>
            </div>
          </div>
          <div className="mission-hero__visual col-span-full lg:col-span-10 lg:col-start-12">
            <div className="mission-image-frame">
              <img
                src="https://res.cloudinary.com/ivywsumb/image/upload/f_auto,q_auto,w_1800,c_fill/v1797304568/IMG_7039.jpg"
                alt="U.S. service members returning home together at an airport"
                fetchPriority="high"
              />
              <div className="mission-image-frame__shade" />
              <div className="mission-image-frame__caption">
                <span className="type-label">MISSION 20 / OUR PURPOSE</span>
                <strong>Standing beside those who serve.</strong>
              </div>
            </div>
            <div className="mission-orbit-card" aria-label="MISSION 20 independent consultancy">
              <div className="mission-orbit-card__seal" aria-hidden="true">
                <span className="mission-orbit-card__ring">M20</span>
                <span className="mission-orbit-card__star">✦</span>
              </div>
              <div>
                <span className="type-label">MISSION 20</span>
                <strong>Support beyond service.</strong>
                <small>Retirement · Leave · Legal coordination</small>
              </div>
            </div>
            <div className="mission-hero__index" aria-hidden="true">01 <span /> 06</div>
          </div>
        </div>
        <div className="mission-hero__bottom page-grid">
          <span>UNITED STATES MILITARY COMMUNITY</span>
          <span>GUIDANCE FOR SERVICE MEMBERS &amp; FAMILIES</span>
          <span>INDEPENDENT CONSULTANCY</span>
        </div>
      </section>

      <section className="mission-proof-strip" aria-label="Our approach">
        <div className="page-grid">
          <div><span>01</span><strong>Personal attention</strong><small>Every inquiry begins with listening.</small></div>
          <div><span>02</span><strong>Clear direction</strong><small>Understand the process and your options.</small></div>
          <div><span>03</span><strong>Appropriate legal support</strong><small>Attorney coordination when needed.</small></div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 py-24 lg:py-32">
        <div className="page-grid">
          <div className="col-span-full lg:col-span-9">
            <SectionEyebrow>How we can help</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[15ch] text-balance">
              Guidance for the moments that matter.
            </h2>
            <p className="mt-6 max-w-(--measure-body) text-silver">
              Every military situation is different. Choose the area closest to your concern and send us an email. We will help you understand what questions to ask and which lawful process may apply.
            </p>
          </div>
          <div className="col-span-full mt-12 grid gap-px border border-hairline bg-hairline md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article key={service.number} className="mission-service-card group">
                <div className="mission-service-card__top">
                  <span className="type-label text-gold">{service.number} / MISSION SUPPORT</span>
                  <span className="mission-service-card__symbol" aria-hidden="true">
                    <span>{service.number}</span>
                  </span>
                </div>
                <div className="mission-service-card__body">
                  <h3 className="type-h3">{service.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-silver">{service.description}</p>
                </div>
                <a
                  href={emailHref(service.subject)}
                  className="mission-service-card__link"
                >
                  Discuss this service <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-hairline bg-forest/35 py-24 lg:py-32">
        <div className="page-grid gap-y-12">
          <div className="col-span-full lg:col-span-8">
            <SectionEyebrow>A straightforward process</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[14ch] text-balance">
              Start with a conversation. Not a complicated application.
            </h2>
          </div>
          <div className="col-span-full grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.number} className="border-t border-gold/60 pt-6">
                <span className="type-label text-gold">{step.number}</span>
                <h3 className="type-h3 mt-5">{step.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-silver">{step.text}</p>
              </article>
            ))}
          </div>
          <div className="col-span-full border border-hairline p-6 sm:p-8">
            <p className="max-w-4xl text-sm leading-relaxed text-silver">
              For your protection, do not attach sensitive military, financial or medical records to your first email. We will tell you if further information is needed and discuss an appropriate secure way to provide it.
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="mission-about py-24 lg:py-32">
        <div className="page-grid gap-y-12">
          <div className="col-span-full lg:col-span-8">
            <SectionEyebrow>About MISSION 20</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[13ch] text-balance">
              Service is a commitment. So is standing by family.
            </h2>
          </div>
          <div className="mission-about__image col-span-full lg:col-span-8 lg:col-start-1 lg:row-start-2">
            <img
              src="https://res.cloudinary.com/ivywsumb/image/upload/f_auto,q_auto,w_1400,c_fill/v1797304568/IMG_7041.jpg"
              alt="A service member reunited with family members"
              loading="lazy"
            />
            <span className="mission-about__image-note">THE PEOPLE BEHIND EVERY SERVICE MEMBER</span>
          </div>
          <div className="col-span-full lg:col-span-10 lg:col-start-10 lg:row-start-2">
            <div className="space-y-5 text-silver">
              <p>
                MISSION 20 is an independent military retirement and legal assistance consultancy. We help service members, spouses, relatives and loved ones make sense of complex administrative processes and identify practical, lawful next steps.
              </p>
              <p>
                We believe people should be able to ask questions without feeling lost in paperwork. Our first step is a conversation: we listen, clarify the concern and explain the type of support that may be appropriate.
              </p>
              <p>
                Where a matter requires legal advice or representation, we can coordinate with an independent attorney who is appropriately licensed for the relevant jurisdiction. Legal services are provided by the attorney, not by MISSION 20.
              </p>
            </div>
            <a href={emailHref("About MISSION 20")} className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-gold no-underline hover:text-platinum">
              Speak with our team <span aria-hidden="true">↗</span>
            </a>
            <div className="mission-about__note mt-10">
              <span aria-hidden="true">✦</span>
              <p>Our role is to help you understand the road ahead. Official decisions remain with the appropriate military authorities.</p>
            </div>
            <div className="mt-5 border border-hairline bg-white/[.025] p-5">
              <span className="type-label text-gold">LEGAL COORDINATION</span>
              <p className="mt-2 text-sm text-platinum">Natalie Safai · California State Bar No. 359322 · Los Angeles</p>
              <p className="mt-2 text-xs leading-relaxed text-silver">Any legal advice or representation is provided independently by the attorney under a separate engagement. MISSION 20 is not a law firm.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="family-homecomings" className="mission-reunion-section py-24 lg:py-32">
        <div className="page-grid gap-y-10">
          <div className="col-span-full lg:col-span-10">
            <SectionEyebrow>The reason behind the mission</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[13ch] text-balance">
              Every family looks forward to the moment they come home.
            </h2>
            <p className="mt-6 max-w-(--measure-body) text-silver">
              Time apart can be difficult. These photographs illustrate the hope, connection and family moments at the heart of the support MISSION 20 aims to provide.
            </p>
          </div>
          <div className="col-span-full grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <figure className="mission-reunion-card mission-reunion-card--portrait">
              <img
                src="https://res.cloudinary.com/ivywsumb/image/upload/f_auto,q_auto,w_1200,c_fill/v1797304571/IMG_7032.jpg"
                alt="A service member embracing a loved one during a homecoming"
                loading="lazy"
              />
              <figcaption>
                <span className="type-label">THE REUNION</span>
                <strong>For the moments worth making it home to.</strong>
              </figcaption>
            </figure>
            <figure className="mission-reunion-card">
              <img
                src="https://res.cloudinary.com/ivywsumb/image/upload/f_auto,q_auto,w_1200,c_fill/v1797304568/IMG_7037.jpg"
                alt="A joyful embrace between a returning service member and a loved one"
                loading="lazy"
              />
              <figcaption>
                <span className="type-label">THE FAMILY</span>
                <strong>For the people waiting with love.</strong>
              </figcaption>
            </figure>
            <figure className="mission-reunion-card">
              <img
                src="https://res.cloudinary.com/ivywsumb/image/upload/f_auto,q_auto,w_1200,c_fill/v1797304568/IMG_7043.jpg"
                alt="Family members welcoming a returning service member with handmade signs"
                loading="lazy"
              />
              <figcaption>
                <span className="type-label">THE HOMECOMING</span>
                <strong>Every return begins with the people who care.</strong>
              </figcaption>
            </figure>
          </div>
          <p className="col-span-full text-xs leading-relaxed text-silver">
            Photographs are shared for illustrative purposes. They do not imply that the people pictured are MISSION 20 clients, staff or case participants.
          </p>
        </div>
      </section>

      <section className="border-y border-hairline py-24 lg:py-32">
        <div className="page-grid gap-y-10">
          <div className="col-span-full lg:col-span-8">
            <SectionEyebrow>Questions, answered</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[12ch]">Know what to expect.</h2>
          </div>
          <div className="col-span-full lg:col-span-10 lg:col-start-10">
            <div className="divide-y divide-hairline border-y border-hairline">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-semibold text-platinum marker:hidden">
                    {faq.question}
                    <span aria-hidden="true" className="text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 max-w-(--measure-body) text-sm leading-relaxed text-silver">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 py-24 lg:py-32">
        <div className="page-grid">
          <div className="col-span-full border border-gold/40 bg-forest p-8 sm:p-12 lg:col-span-18 lg:col-start-2 lg:p-16">
            <SectionEyebrow>Your next step</SectionEyebrow>
            <h2 className="type-h2 mt-6 max-w-[14ch] text-balance">
              Tell us what your family is facing.
            </h2>
            <p className="mt-6 max-w-(--measure-body) text-silver">
              Send a brief email explaining the kind of assistance you are looking for. Please leave out sensitive personal or service information at this stage.
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[.16em] text-gold">Los Angeles, California · Serving the U.S. military community</p>
            <a href={emailHref("General MISSION 20 Inquiry")} className="mt-9 inline-flex min-h-12 items-center justify-center bg-gold px-7 py-3 text-sm font-semibold text-obsidian no-underline hover:bg-gold-300">
              o20mission@outlook.com <span aria-hidden="true" className="ml-3">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="page-grid">
          <div className="col-span-full border-t border-hairline pt-8 lg:col-span-16">
            <p className="text-xs leading-relaxed text-silver">
              MISSION 20 is an independent consultancy and is not affiliated with or endorsed by the U.S. Department of Defense, the Department of Veterans Affairs or any branch of the U.S. Armed Forces. MISSION 20 does not make military decisions, submit requests as though it were a military authority, guarantee leave, retirement, separation or benefits approvals, or bypass official procedures. This website is general information, not legal advice. Legal advice and representation, when appropriate, are provided by an independent attorney under a separate attorney-client engagement.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
