import type { Editorial } from "../../data/kinds";
import { getPeptide } from "@/lib/peptides";
import { entity, medicalWebPage } from "@/lib/structured-data";
import { ReviewByline } from "./ReviewByline";
import { CompoundLinks, Heading, LinkRow, Passages, pageSources, RecordPage, SourceList } from "./EditorialRecord";

export function GuideArticle({ record: g, terms = [] }: {
  record: Editorial["guides"][number];
  terms?: { slug: string; term: string }[];
}) {
  const refs = pageSources(g.sections.flatMap(s => s.paragraphs));
  const dates = { updated: g.updated ?? undefined, reviewed: g.reviewed ?? undefined };
  const page = medicalWebPage({ name: g.title, path: "/guides/" + g.slug, description: g.deck, dates, sources: refs,
    about: g.compounds.map(slug => entity(getPeptide(slug)!)) });
  return (
    <RecordPage title={g.title} nodes={[page]} trail={[{ name: "Guides", path: "/guides" }, { name: g.title, path: "/guides/" + g.slug }]}>
      <p className="mt-5 max-w-prose font-serif text-xl leading-snug text-ink/90">{g.deck}</p>
      <div className="mt-4 text-sm text-muted">
        <ReviewByline entry={dates} />
      </div>
      {g.sections.length > 2 && (
        <nav aria-label="On this page" className="mt-8 border-y border-line py-3 text-sm">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {g.sections.map(s => (
              <li key={s.id}><a href={"#" + s.id} className="font-medium text-plum-500 underline-offset-4 hover:underline">{s.heading}</a></li>
            ))}
          </ul>
        </nav>
      )}
      {g.sections.map(s => (
        <section key={s.id}>
          <Heading id={s.id}>{s.heading}</Heading>
          <Passages items={s.paragraphs} refs={refs} />
        </section>
      ))}
      <LinkRow label="Terms" links={terms.map(t => ({ href: "/glossary/" + t.slug, name: t.term }))} />
      <CompoundLinks slugs={g.compounds} />
      <SourceList refs={refs} />
    </RecordPage>
  );
}
