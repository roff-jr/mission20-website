import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-grid gap-y-10 pt-24 pb-8 lg:pt-32">
      <p className="type-label col-span-full text-silver lg:col-span-4">404 · Not found</p>
      <div className="col-span-full lg:col-start-5 lg:col-end-17">
        <h1 className="type-h1">{"We couldn't find that page."}</h1>
        <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">
          It may have moved, or the address may be mistyped.
        </p>
        <p className="mt-10">
          <Link href="/" className="text-platinum hover:decoration-gold">
            Return to the start
          </Link>
        </p>
      </div>
    </div>
  );
}
