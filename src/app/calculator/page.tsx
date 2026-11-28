import { ConsolePage } from "@/components/calculator/ConsolePage";
import { PlanningConsole } from "@/components/calculator/PlanningConsole";
import { routes } from "@/config/routes";
import { consoleCopy } from "@/copy/calculator";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.calculator);

export default function Page() {
  return (
    <ConsolePage label={consoleCopy.label} heading={consoleCopy.heading} lead={consoleCopy.lead}>
      <PlanningConsole />
    </ConsolePage>
  );
}
