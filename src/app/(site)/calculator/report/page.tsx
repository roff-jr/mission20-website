import { ConsolePage } from "@/components/calculator/ConsolePage";
import { Report } from "@/components/calculator/Report";
import { routes } from "@/config/routes";
import { consoleCopy } from "@/copy/calculator";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.calculatorReport);

export default function Page() {
  return (
    <ConsolePage label={consoleCopy.report.label} heading={consoleCopy.report.heading} lead={consoleCopy.report.lead}>
      <Report />
    </ConsolePage>
  );
}
