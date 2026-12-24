import type { RegisterEntry } from "../../data/catalog";
import { CompoundLinks, External } from "./EditorialRecord";

const KINDS = {
  retraction: { title: "Retracted", note: "The journal withdrew the paper. It no longer supports any claim here." },
  concern: { title: "Notice of concern", note: "The journal told readers to be cautious. The paper is not retracted by this notice." },
  correction: { title: "Corrected", note: "The journal changed part of the paper. The corrected version stands." },
} as const;

/** One anchor per notice, so a page can link to the exact row. */
export function RetractionRegister({ entries }: { entries: RegisterEntry[] }) {
  return (Object.keys(KINDS) as (keyof typeof KINDS)[]).map(kind => {
    const rows = entries.filter(r => r.kind === kind);
    if (!rows.length) return null;
    return (
      <section key={kind} className="mt-12">
        <h2 className="text-2xl font-medium text-plum">{KINDS[kind].title}</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">{KINDS[kind].note}</p>
        <ul className="mt-5 space-y-5">
          {rows.map(r => (
            <li key={r.slug} id={r.slug} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 target:outline-2 target:outline-plum-500">
              <p className="leading-relaxed text-ink/85">{r.text}</p>
              <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[7rem_1fr]">
                <dt className="text-muted">Paper</dt>
                <dd><External source={{ label: r.affected.label ?? "Original paper", href: r.affected.href }} /></dd>
                <dt className="text-muted">Notice</dt>
                <dd className="space-y-1">{r.notices.map(n => <div key={n.href}><External source={n} /></div>)}</dd>
              </dl>
              <CompoundLinks slugs={r.compounds} label="Affects" />
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
