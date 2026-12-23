/** Shared parts for glossary, guide, stack, jurisdiction and register pages. Server only. */
import Link from "next/link";
import { citationGap } from "../../data/kinds";
import { getPeptide, type CitationNeeded as Marker, type Source } from "@/lib/peptides";
import { site } from "@/lib/site";
import { CitationNeeded } from "./CitationNeeded";

export type Passage = { text: string; source: Source | Marker | null };

/** Fixed records on the page, in first-citation order. Markers are not sources. */
export function pageSources(passages: Pick<Passage, "source">[]): Source[] {
  const refs = new Map<string, Source>();
  for (const { source } of passages) {
    if (source && typeof source !== "string" && !refs.has(source.href)) refs.set(source.href, source);
  }
  return [...refs.values()];
}

export function Cite({ source, refs }: { source: Passage["source"]; refs: Source[] }) {
  if (!source) return null;
  if (typeof source === "string") return <> <CitationNeeded gap={citationGap(source) ?? source} /></>;
  const n = refs.findIndex(r => r.href === source.href) + 1;
  if (!n) throw new Error("Uncited source " + source.href);
  return (
    <>
      {" "}
      <a href={`#ref-${n}`} aria-label={`Source ${n}`}
        className="inline-block min-w-6 text-center text-xs leading-6 font-medium text-plum-500 underline underline-offset-2 hover:text-plum">
        [{n}]
      </a>
    </>
  );
}

export function Passages({ items, refs }: { items: Passage[]; refs: Source[] }) {
  return items.map((p, i) => (
    <p key={i} className="mt-4 max-w-prose leading-relaxed text-ink/85">
      {p.text}<Cite source={p.source} refs={refs} />
    </p>
  ));
}

export function External({ source }: { source: Source }) {
  return (
    <a href={source.href} target="_blank" rel="noopener noreferrer"
      className="text-plum-500 underline underline-offset-4 hover:text-plum-600">
      {source.label}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function Heading({ children, id }: { children: React.ReactNode; id?: string }) {
  return <h2 id={id} className="mt-12 scroll-mt-24 text-2xl font-medium text-plum">{children}</h2>;
}

export function SourceList({ refs }: { refs: Source[] }) {
  if (!refs.length) return null;
  return (
    <section>
      <Heading id="references">References</Heading>
      <ol className="mt-4 space-y-2">
        {refs.map((r, i) => (
          <li key={r.href} id={`ref-${i + 1}`} tabIndex={-1}
            className="flex scroll-mt-24 gap-2 text-sm text-ink/75 target:bg-plum-050 target:outline-2 target:outline-plum-500">
            <span className="shrink-0 font-mono text-muted">[{i + 1}]</span>
            <External source={r} />
          </li>
        ))}
      </ol>
    </section>
  );
}

const pill = "rounded-full bg-plum-050 px-3 py-1.5 text-xs font-medium text-plum-500 hover:bg-plum-500 hover:text-surface";

export function LinkRow({ label, links }: { label: string; links: { href: string; name: string }[] }) {
  if (!links.length) return null;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      {links.map(l => <Link key={l.href} href={l.href} className={pill}>{l.name}</Link>)}
    </div>
  );
}

export function CompoundLinks({ slugs, label = "In the catalog" }: { slugs: string[]; label?: string }) {
  return <LinkRow label={label} links={slugs.map(slug => ({ href: `/peptides/${slug}`, name: getPeptide(slug)!.name }))} />;
}

/** Page frame: the visible trail and its structured copy come from one list. */
export function RecordPage({ trail, title, eyebrow, children }: {
  /** Ancestors after Home, then this page. */
  trail: { name: string; path: string }[];
  title: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  const crumbs = [{ name: "Home", path: "" }, ...trail];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem", position: i + 1, name: c.name, item: site.url + c.path,
    })),
  };
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
        {crumbs.slice(0, -1).map(c => (
          <span key={c.path} className="contents">
            <Link href={c.path || "/"} className="hover:underline">{c.name}</Link>
            <span aria-hidden>/</span>
          </span>
        ))}
        <span aria-current="page" className="min-w-0 flex-1 truncate text-ink">{crumbs.at(-1)!.name}</span>
      </nav>
      {eyebrow && (
        <p className="mt-8 text-xs font-semibold tracking-widest text-plum-500 uppercase">{eyebrow}</p>
      )}
      <h1 className={`${eyebrow ? "mt-3" : "mt-8"} text-4xl font-medium text-balance text-plum`}>{title}</h1>
      {children}
    </main>
  );
}
