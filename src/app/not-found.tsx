import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteChrome } from "@/components/layout/SiteChrome";

/** An address no page owns. It has no group layout, so it brings the header and footer itself. */
export default function NotFound() {
  return (
    <SiteChrome deferHeader>
      <NotFoundContent />
    </SiteChrome>
  );
}
