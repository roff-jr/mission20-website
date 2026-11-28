import { StatusLamp } from "@/components/ui/Status";
import { entriesCopy } from "@/copy/pages";

/**
 * What a list of content entries shows until reviewed entries exist: the
 * honest state, not a plausible-looking list.
 */
export function EntriesInReview({ code }: { code?: string }) {
  return (
    <div className="border-t border-hairline pt-6">
      <p className="type-label flex items-center gap-2.5 text-amber">
        <StatusLamp state="review" />
        {entriesCopy.emptyHeading}
        {code && <span className="text-silver">{code}</span>}
      </p>
      <p className="mt-4 max-w-(--measure-body) text-silver">{entriesCopy.empty}</p>
    </div>
  );
}
