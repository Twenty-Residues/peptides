import type { Editorial } from "../../data/kinds";
import { ReviewByline } from "./ReviewByline";
import { CompoundLinks, LinkRow, pageSources, RecordPage, SourceList } from "./EditorialRecord";

/** A definition, not a claim, so there is no tier badge. */
export function GlossaryEntry({ record: g, terms = [] }: {
  record: Editorial["glossary"][number];
  terms?: { slug: string; term: string }[];
}) {
  return (
    <RecordPage title={g.term} trail={[{ name: "Glossary", path: "/glossary" }, { name: g.term, path: "/glossary/" + g.slug }]}>
      {g.aka.length > 0 && <p className="mt-2 text-sm text-muted">Also written: {g.aka.join(", ")}</p>}
      <p className="mt-6 max-w-prose font-serif text-xl leading-snug text-ink/90">{g.definition}</p>
      {g.body.map(text => <p key={text} className="mt-4 max-w-prose leading-relaxed text-ink/85">{text}</p>)}
      <LinkRow label="Related terms" links={terms.map(t => ({ href: "/glossary/" + t.slug, name: t.term }))} />
      <CompoundLinks slugs={g.compounds} label="Used in" />
      <SourceList refs={pageSources(g.sources.map(source => ({ source })))} />
      <div className="mt-10 text-sm text-muted">
        <ReviewByline entry={{ updated: g.updated ?? undefined, reviewed: g.reviewed ?? undefined }} />
      </div>
    </RecordPage>
  );
}
