import { MarginLog } from "@/components/layout/MarginLog";
import { threshold } from "@/copy/home";

/**
 * The other half of the sentence, in the light. One of the site's two
 * uppercase statements. The field shifts from obsidian to dawn here and
 * stays warm through Legacy. Next missions are an index, not cards.
 */
export function LifeAfterService() {
  return (
    <section
      aria-labelledby="statement-heading"
      className="bg-[linear-gradient(to_bottom,var(--color-obsidian),var(--color-dawn)_18rem)] pt-20 pb-32 lg:pt-28"
    >
      <div className="page-grid">
        <h2
          id="statement-heading"
          className="type-statement col-span-full max-w-[14ch] text-balance text-platinum lg:col-start-5 lg:col-end-20"
        >
          {threshold.statement}
        </h2>
      </div>
      <MarginLog as="div" wide className="mt-20 lg:mt-28">
        <p className="type-lead max-w-(--measure-lead) text-silver">{threshold.intro}</p>
        <dl className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {threshold.missions.map((m) => (
            <div key={m.name} className="border-t border-hairline pt-5">
              <dt className="type-h3">{m.name}</dt>
              <dd className="mt-2 max-w-[48ch] text-silver">{m.text}</dd>
            </div>
          ))}
        </dl>
      </MarginLog>
    </section>
  );
}
