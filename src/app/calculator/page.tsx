import { PageStub } from "@/components/layout/PageStub";
import { routes } from "@/config/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.calculator);

export default function Page() {
  return <PageStub route={routes.calculator} />;
}
