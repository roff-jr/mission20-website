import { Icon } from "@/components/ui/Icon";
import { familySources, type FamilySourceId } from "@/config/family";

/**
 * The official pages behind one statement, set small under it. A family can
 * follow any step straight to the page it comes from.
 */
export function Cites({ ids, className }: { ids: readonly FamilySourceId[]; className?: string }) {
  if (ids.length === 0) return null;
  return (
    <p className={className ?? "mt-3 text-[0.8125rem] text-silver"}>
      <span className="visually-hidden">Sources: </span>
      {ids.map((id, i) => {
        const s = familySources[id];
        return (
          <span key={id}>
            {i > 0 && ", "}
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-baseline gap-1 text-silver underline decoration-hairline-emphasis underline-offset-4 hover:text-platinum hover:decoration-gold"
            >
              {s.publisher}
              <Icon name="external" size={12} className="self-center" />
              <span className="visually-hidden">: {s.name} (opens in a new tab)</span>
            </a>
          </span>
        );
      })}
    </p>
  );
}

/** Every official page a family page relies on, with the date it was last checked. */
export function FamilySources({
  ids,
  heading,
  checked,
  note,
}: {
  ids: readonly FamilySourceId[];
  /** Only when the surrounding section isn't already titled. */
  heading?: string;
  checked: string;
  note: string;
}) {
  const unique = [...new Set(ids)];
  return (
    <div>
      {heading && <h3 className="type-h3">{heading}</h3>}
      <ul className={`${heading ? "mt-5 " : ""}grid gap-px border border-hairline bg-hairline`}>
        {unique.map((id) => {
          const s = familySources[id];
          return (
            <li key={id} className="grid gap-1 bg-obsidian px-5 py-4 md:grid-cols-[1fr_auto] md:gap-6">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold"
              >
                {s.name}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <p className="type-data text-[0.8125rem] text-silver">
                {s.publisher}, {checked.toLowerCase()} <CheckedDate iso={s.checked} />
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 max-w-(--measure-body) text-[0.8125rem] text-silver">{note}</p>
    </div>
  );
}

function CheckedDate({ iso }: { iso: string }) {
  const [y, m, d] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (
    <time dateTime={iso} className="uppercase tabular-nums">
      {d} {months[Number(m) - 1]} {y}
    </time>
  );
}
