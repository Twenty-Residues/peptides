import { regions } from "../../data/regions";
import type { Editorial } from "../../data/kinds";
import { ReviewByline } from "./ReviewByline";
import { CompoundLinks, Heading, Passages, pageSources, RecordPage, SourceList } from "./EditorialRecord";

export function JurisdictionRecord({ record: j }: { record: Editorial["jurisdictions"][number] }) {
  const refs = pageSources(j.facts);
  return (
    <RecordPage title={j.title} eyebrow={`${regions[j.region]} · ${j.authority}`}
      trail={[{ name: "Jurisdictions", path: "/jurisdictions" }, { name: j.title, path: "/jurisdictions/" + j.slug }]}>
      <p className="mt-5 max-w-prose font-serif text-xl leading-snug text-ink/90">{j.summary}</p>
      <p className="mt-4 text-sm text-muted">
        Record last read <time dateTime={j.checked}>{new Date(j.checked).toLocaleDateString("en-US", {
          year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
        })}</time>. Rules change. The cited record governs, and this is not legal advice.
      </p>
      <Heading>What the record says</Heading>
      <Passages items={j.facts} refs={refs} />
      <CompoundLinks slugs={j.compounds} label="Covers" />
      <SourceList refs={refs} />
      <div className="mt-10 text-sm text-muted">
        <ReviewByline entry={{ updated: j.updated ?? undefined, reviewed: j.reviewed ?? undefined }} />
      </div>
    </RecordPage>
  );
}
