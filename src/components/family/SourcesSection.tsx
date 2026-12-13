import { PageSection } from "@/components/layout/PageHeader";
import type { FamilySourceId } from "@/config/family";
import { familySourcesCopy } from "@/copy/family";
import { FamilySources } from "./Cites";

/** The closing section of a family page: every official page it relies on. */
export function SourcesSection({ ids }: { ids: readonly FamilySourceId[] }) {
  return (
    <PageSection id="sources" heading={familySourcesCopy.heading}>
      <FamilySources ids={ids} checked={familySourcesCopy.checked} note={familySourcesCopy.note} />
    </PageSection>
  );
}
