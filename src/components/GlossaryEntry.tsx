import type { Editorial } from "../../data/kinds";
import { getPeptide } from "@/lib/peptides";
import { DEFINITION_ID, entity, glossaryTerm } from "@/lib/structured-data";
import { ReviewByline } from "./ReviewByline";
import { CompoundLinks, LinkRow, pageSources, RecordPage, SourceList } from "./EditorialRecord";

/** A definition, not a claim, so there is no tier badge. */
export function GlossaryEntry({ record: g, terms = [] }: {
  record: Editorial["glossary"][number];
  terms?: { slug: string; term: string }[];
}) {
  const refs = pageSources(g.sources.map(source => ({ source })));
  const dates = { updated: g.updated ?? undefined, reviewed: g.reviewed ?? undefined };
  const page = glossaryTerm({ term: g.term, aka: g.aka, definition: g.definition, path: "/glossary/" + g.slug, dates,
    sources: refs, about: g.compounds.map(slug => entity(getPeptide(slug)!)) });
  return (
    <RecordPage title={g.term} nodes={[page]} trail={[{ name: "Glossary", path: "/glossary" }, { name: g.term, path: "/glossary/" + g.slug }]}>
      {g.aka.length > 0 && <p className="mt-2 text-sm text-muted">Also written: {g.aka.join(", ")}</p>}
      <p id={DEFINITION_ID} className="mt-6 max-w-prose font-serif text-xl leading-snug text-ink/90">{g.definition}</p>
      {g.body.map(text => <p key={text} className="mt-4 max-w-prose leading-relaxed text-ink/85">{text}</p>)}
      <LinkRow label="Related terms" links={terms.map(t => ({ href: "/glossary/" + t.slug, name: t.term }))} />
      <CompoundLinks slugs={g.compounds} label="Used in" />
      {["growth-hormone", "ghrh", "igf-1", "secretagogue"].includes(g.slug) && <LinkRow label="Molecular portrait" links={[{ href: "/guides/recombinant-human-growth-hormone", name: "191 amino acids · Human growth hormone" }]} />}
      <SourceList refs={refs} />
      <div className="mt-10 text-sm text-muted">
        <ReviewByline entry={dates} />
      </div>
    </RecordPage>
  );
}
