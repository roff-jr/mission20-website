import { ConsolePage } from "@/components/calculator/ConsolePage";
import { ReviewStatus } from "@/components/layout/ReviewStatus";
import { ButtonLink } from "@/components/ui/Button";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { calculatorCopyReview, methodologyCopy } from "@/copy/calculator";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.methodology);

export default function Page() {
  const m = methodologyCopy;
  return (
    <ConsolePage label={m.label} heading={m.heading} lead={m.lead}>
      <div className="grid gap-16">
        {m.sections.map((s) => (
          <section key={s.heading} aria-labelledby={`m-${s.heading}`} className="max-w-(--measure-body)">
            <h2 id={`m-${s.heading}`} className="type-h3">
              {s.heading}
            </h2>
            <div className="mt-5 grid gap-4 text-silver">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <ReviewStatus review={calculatorCopyReview} heading={m.review} />
        <div className="grid max-w-(--measure-body) gap-3 border-t border-hairline pt-10 text-[0.875rem] text-silver">
          <p>{disclaimers.calculatorEducational.text}</p>
          <p>{disclaimers.readinessEstimate.text}</p>
        </div>
        <ButtonLink href={routes.calculator.path} className="justify-self-start">
          Open the planning console
        </ButtonLink>
      </div>
    </ConsolePage>
  );
}
