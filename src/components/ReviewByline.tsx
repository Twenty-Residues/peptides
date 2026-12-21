import type { ReviewDates } from "@/lib/review";
import { editorial } from "@/lib/site";

function date(iso: string) {
  return <time dateTime={iso}>{new Date(iso).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  })}</time>;
}

export function ReviewByline({ entry, overdue }: { entry: ReviewDates; overdue?: boolean }) {
  const { reviewedBy, reviewed, updated } = entry;
  return (
    <>
      <p>
        Written by {editorial.writtenBy}.{" "}
        {reviewedBy
          ? <>Medically reviewed by {reviewedBy.name}, {reviewedBy.credential}, on {date(reviewedBy.date)}.</>
          : <>Medical review is {editorial.reviewStatus}.</>}
      </p>
      {(updated || reviewed) && (
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          {updated && <span>Last updated {date(updated)}.</span>}
          {reviewed && <span>Editorial review · {date(reviewed)}</span>}
          {overdue && (
            <span className="inline-flex items-center rounded-full bg-caution-bg px-2 py-0.5 text-xs font-medium text-caution ring-1 ring-caution-ring/20 ring-inset">
              Review overdue
            </span>
          )}
        </p>
      )}
    </>
  );
}
