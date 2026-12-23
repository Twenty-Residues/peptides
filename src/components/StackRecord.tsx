import Link from "next/link";
import type { StackView } from "../../data/catalog";
import { TierBadge } from "@/lib/evidence";
import { ReviewByline } from "./ReviewByline";
import { Heading, Passages, pageSources, RecordPage, SourceList } from "./EditorialRecord";

/** The gap comes first. A tier shown before it would read as a grade for the combination. */
export function StackRecord({ record: s }: { record: StackView }) {
  const refs = pageSources(s.evidenceGap);
  return (
    <RecordPage title={s.name} eyebrow="Stack" trail={[{ name: "Stacks", path: "/stacks" }, { name: s.name, path: "/stacks/" + s.slug }]}>
      {s.aka.length > 0 && <p className="mt-2 text-sm text-muted">Also called: {s.aka.join(", ")}</p>}
      <section className="mt-8 rounded-2xl border border-caution-ring/20 bg-caution-bg px-6 pt-5 pb-6">
        <h2 className="text-xl font-medium text-caution">What is not known</h2>
        <Passages items={s.evidenceGap} refs={refs} />
      </section>
      <section>
        <Heading>The parts, graded alone</Heading>
        <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
          {s.tier
            ? <>We grade a stack by its weakest part. That makes this one <TierBadge tier={s.tier} />. The tier covers each peptide studied alone. It says nothing about taking them together.</>
            : <>One part has no graded claim, so the stack has no tier.</>}
        </p>
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {s.parts.map(p => (
            <li key={p.slug} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <Link href={"/peptides/" + p.slug} className="font-medium text-plum-500 underline-offset-4 hover:underline">{p.name}</Link>
              {p.tier ? <TierBadge tier={p.tier} /> : <span className="text-sm text-muted">No tier</span>}
            </li>
          ))}
        </ul>
      </section>
      <SourceList refs={refs} />
      <div className="mt-10 text-sm text-muted">
        <ReviewByline entry={{ updated: s.updated ?? undefined, reviewed: s.reviewed ?? undefined }} />
      </div>
    </RecordPage>
  );
}
