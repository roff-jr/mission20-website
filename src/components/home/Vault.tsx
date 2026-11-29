import { MarginLog } from "@/components/layout/MarginLog";
import { Disclosure } from "@/components/ui/Disclosure";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { TextLink } from "@/components/ui/TextLink";
import { TitleBlock } from "@/components/ui/TitleBlock";
import { getBenefitCategory } from "@/config/taxonomy";
import { vault } from "@/copy/home";

/**
 * 01 · Understand. The benefits vault: six drawers like a map cabinet's flat
 * files. Each opens from its seam, says what it covers and what to ask, and
 * is honest about its review status until the benefits reviewer signs it off.
 */
/** `heading` replaces the homepage heading where a page already says it (the benefits hub). */
export function Vault({ heading = vault.heading }: { heading?: string } = {}) {
  return (
    <MarginLog
      id="understand"
      aria-labelledby="vault-heading"
      aside={<MissionLabel number={vault.number} name={vault.label} />}
    >
      <h2 id="vault-heading" className="type-h2">
        {heading}
      </h2>
      <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{vault.lead}</p>

      <div className="mt-14 border-b border-hairline">
        {vault.drawers.map((d, i) => {
          const category = getBenefitCategory(d.id);
          return (
            <Disclosure key={d.id} summary={d.title} tab={category?.code} defaultOpen={i === 0}>
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <div>
                  <p className="max-w-(--measure-body) text-platinum/90">{d.text}</p>
                  <p className="mt-6">
                    <TextLink href={`/benefits/${d.id}`}>{vault.more}</TextLink>
                  </p>
                </div>
                <div>
                  <h4 className="text-[0.8125rem] text-silver">{vault.questionsHeading}</h4>
                  <ul className="mt-3 space-y-2.5">
                    {d.questions.map((q) => (
                      <li key={q} className="flex gap-3 text-[0.9375rem]">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-hairline-emphasis" />
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <TitleBlock
                className="mt-8"
                columns={3}
                items={[
                  { label: "Jurisdiction", value: "US federal" },
                  { label: "Applies to", value: "Depends on your service" },
                  { label: "Status", value: <span className="text-amber">{vault.review}</span> },
                ]}
              />
            </Disclosure>
          );
        })}
      </div>
    </MarginLog>
  );
}
