import { Icon } from "@/components/ui/Icon";
import { officialSources, type OfficialSourceId } from "@/config/official-sources";
import { entriesCopy } from "@/copy/pages";

/** Where to confirm: official sources, opened in a new tab, never implying affiliation. */
export function OfficialSources({
  ids,
  titled = false,
}: {
  ids: readonly OfficialSourceId[];
  /** Add its own heading (when the surrounding section isn't already about sources). */
  titled?: boolean;
}) {
  return (
    <div>
      {titled && <h3 className="type-h3">{entriesCopy.sourcesHeading}</h3>}
      <ul className={titled ? "mt-5 grid gap-3" : "grid gap-3"}>
        {ids.map((id) => {
          const s = officialSources[id];
          return (
            <li key={id}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-baseline gap-3 text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold"
              >
                {s.name}
                <span className="type-data text-[0.8125rem] text-silver no-underline">{new URL(s.url).host}</span>
                <Icon name="external" size={14} className="self-center text-silver" />
                <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[0.8125rem] text-silver">{entriesCopy.sourcesNote}</p>
    </div>
  );
}
