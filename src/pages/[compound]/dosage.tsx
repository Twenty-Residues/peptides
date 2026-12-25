import { PageHead } from "@/components/PageHead";
import type { InferGetStaticPropsType } from "next";
import Link from "next/link";
import { getPeptide, peptides } from "@/lib/peptides";
import { site } from "@/lib/site";
import { monographPreview } from "@/lib/monograph-preview";
import { breadcrumbs, entity, medicalWebPage } from "@/lib/structured-data";
import { JsonLd } from "@/components/JsonLd";
import { loadData } from "../../../data/catalog";
import { amount, studies, coverage, states } from "../../../data/studies";
import type { Data } from "../../../data/schema";
import { Disclaimer } from "@/components/Disclaimer";
import { doseLink, exclusionLine } from "@/lib/copy";

const tabs = [["human", "Human"], ["animal", "Animal"], ["in_vitro", "In vitro"]] as const;
const notice = "Study records, not medical advice.";
const link = "font-medium text-plum-500 underline decoration-plum-500/35 underline-offset-4 hover:decoration-current";
const table = "max-lg:block max-lg:[&_caption]:block max-lg:[&_thead]:sr-only max-lg:[&_tbody]:block max-lg:[&_tr]:block max-lg:[&_tbody_th]:block max-lg:[&_tbody_th]:bg-plum-050 w-full text-left text-sm leading-relaxed [&_th]:text-plum [&_th]:font-semibold [&_th]:p-4 [&_td]:p-4 [&_tr]:align-top [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_thead]:bg-plum-050";
const frame = "mt-4 overflow-x-auto rounded-xl border border-line bg-surface";
type Source = Data["sources"][number];
const CONFIDENCE: Record<string, [string, string]> = {
  unverified: ["Not yet verified", "We have not confirmed this record against its source."],
  single_source: ["One source", "Confirmed against a single source."],
  corroborated: ["Corroborated", "Confirmed against two or more sources that agree."],
  contested: ["Sources disagree", "The sources give different figures; both are cited."],
};

export function getStaticPaths() {
  return { paths: peptides.map(p => ({ params: { compound: p.slug } })), fallback: false };
}

export function getStaticProps({ params }: { params: { compound: string } }) {
  const p = getPeptide(params.compound);
  if (!p) throw new Error("Unknown compound " + params.compound);
  const { groups, formulations: all, sources } = studies(loadData(), p.slug);
  // Label formulations only for an approved product: the label is the record.
  const formulations = p.regulatory?.status === "approved" ? all : [];
  const { status, note, reference, needed } = coverage(p.slug);
  const amounts = Object.fromEntries(Object.values(groups).flat().map(r => [r.id, amount(r)]));
  const ids = new Set([...Object.values(groups).flat().flatMap(r => [r.source_id, r.second_source_id]),
    ...formulations.map(f => f.source_id)]);
  return { props: {
    amounts, p: { name: p.name, slug: p.slug }, about: [entity(p)], imageAlt: monographPreview(p).alt, groups, formulations, note, reference, needed,
    state: states[status] + (status === "none" ? " for dosing in this review" : ""),
    gap: doseLink(status).line,
    exclusions: { ...exclusionLine(p.name, (p.contraindications ?? []).map(c => c.basis)),
      href: "/peptides/" + p.slug + (p.contraindications ? "#contraindications" : "#safety") },
    status,
    lastVerified: Object.values(groups).flat().map(r => r.verified_at).sort().at(-1) ?? null,
    labelSource: p.regulatory?.status === "approved"
      ? ([...sources.values()].find(s => s.kind === "label" && ids.has(s.id)) ?? null) : null,
    citations: [...sources.values()].filter(s => ids.has(s.id)),
  } };
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <td className="max-lg:grid max-lg:grid-cols-[36%_1fr] max-lg:gap-3 max-lg:border-b max-lg:border-line max-lg:py-3!">
      <span aria-hidden="true" className="font-medium text-muted lg:hidden">{label}</span>
      <div>{children}</div>
    </td>
  );
}

function sourceLabel(source: Source) {
  const url = new URL(source.url);
  const id = url.pathname.split("/").filter(Boolean).at(-1);
  const label = source.kind === "label" ? "FDA label · " + (source.url.match(/\/label\/(\d{4})\//)?.[1] ?? "DailyMed")
    : url.hostname === "pubmed.ncbi.nlm.nih.gov" ? "PMID " + id : id;
  return source.title ?? label ?? source.url;
}

function Citation({ source }: { source: Source }) {
  return <a className={link} href={source.url} rel="noopener noreferrer">{sourceLabel(source)}</a>;
}

export default function DosagePage({ amounts, p, about, imageAlt, groups, formulations, note, reference, needed, exclusions, state, gap, status, lastVerified, labelSource, citations }:
  InferGetStaticPropsType<typeof getStaticProps>) {
  const sources = new Map(citations.map(s => [s.id, s]));
  const rows = Object.values(groups).flat();
  const url = site.url + "/" + p.slug + "/dosage";
  const crumbs = [["Home", "/"], ["Catalog", "/peptides"], [p.name, "/peptides/" + p.slug], ["Dosage", "/" + p.slug + "/dosage"]];
  const graph = [
    medicalWebPage({ name: p.name + " dosage in research", path: "/" + p.slug + "/dosage", description: note, about,
      sources: citations.map(s => ({ label: sourceLabel(s), href: s.url })) }),
    breadcrumbs(crumbs.slice(1).map(([name, path]) => ({ name, path }))),
    ...(rows.length && status !== "none" ? [{
      "@type": "Dataset", name: p.name + " research doses and concentrations", description: note, url,
      creator: { "@type": "Organization", name: site.org },
      citation: citations.map(s => s.url),
      variableMeasured: ["Route", "Reported amount or concentration", "Population", "Frequency", "Duration"],
    }] : []),
  ];
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <PageHead title={p.name + " dosage in research"} description={note} path={"/" + p.slug + "/dosage"}
        image={"/peptides/" + p.slug} alt={imageAlt} />
      <JsonLd nodes={graph} />
      <nav className="flex flex-wrap gap-2 text-sm text-muted" aria-label="Breadcrumb">
        {crumbs.slice(0, -1).map(([name, path]) => <span key={path}><Link className="hover:underline" href={path}>{name}</Link> /</span>)}
        <span aria-current="page">Dosage</span>
      </nav>
      <header className="mt-8 max-w-3xl">
        <h1 className="font-serif text-[2rem] break-words leading-tight text-plum sm:text-5xl">{p.name} dosage in research</h1>
        <p className="mt-5 border-l-4 border-gold pl-3 font-semibold text-plum">{state}</p>
        {lastVerified && <p className="mt-2 text-sm text-muted">Records last verified <time dateTime={lastVerified}>{lastVerified}</time></p>}
        {gap && <p className="mt-3 text-lg font-medium leading-relaxed text-ink">{gap}</p>}
        <p className="mt-4 text-lg leading-relaxed">{note} <a href={reference.href} className={link + " text-base"}>{reference.label}</a></p>
        <p className="mt-4 leading-relaxed">{exclusions.line} <Link className={link} href={exclusions.href}>{exclusions.label}</Link></p>
        <Disclaimer className="mt-5 max-w-prose text-sm text-muted" />
      </header>
      <nav aria-label="Research populations" className="sticky top-0 z-10 mt-8 flex flex-wrap gap-x-5 border-y border-line bg-background py-2 text-sm font-medium text-plum">
        {tabs.map(([key, label]) => <a className="py-2 hover:underline" href={"#" + key} key={key}>{label} <span className="text-muted">({groups[key].length})</span></a>)}
        {formulations.length > 0 && <a href="#formulations" className="py-2 hover:underline">Formulations</a>}
      </nav>
      {tabs.map(([key, label]) => (
        <section key={key} id={key} className="mt-9 scroll-mt-28">
          <details open={key === "human" || groups[key].length === 0} className="group">
          <summary className="cursor-pointer list-none">
            <h2 className="inline font-serif text-3xl text-plum">{label} evidence</h2>
            {key !== "human" && groups[key].length > 0 && <span className="ml-3 text-sm text-muted group-open:hidden">Show {groups[key].length} {groups[key].length === 1 ? "record" : "records"}</span>}
          </summary>
          {key === "human" && <p className="mt-2 text-sm text-muted">Only product labels, randomized trials and meta-analyses qualify for this table. Amounts are what specific studies or dated labels used, not starting doses.</p>}
          {key === "human" && labelSource && <p className="mt-2 text-sm">For prescribing, the label is the authority: see Section 2, Dosage and Administration, in the <Citation source={labelSource} />.</p>}
          {groups[key].length === 0 ?
            <>
              <p className="mt-3 text-ink">No {label.toLowerCase()} dose records have been verified for {p.name} yet.</p>
              {key === "human" && needed && <p className="mt-3 max-w-prose leading-relaxed text-ink"><strong className="font-semibold text-plum">What would fill this table.</strong> {needed}</p>}
            </> :
            <>
              {key !== "human" && <p className="mt-2 text-sm text-caution">These findings cannot establish a human dose.</p>}
              <div className={frame} tabIndex={0} role="region" aria-label={label + " study records"}>
                <table className={table + " lg:min-w-[960px]"}>
                  <caption className="caption-bottom p-4 text-left text-xs text-muted">{notice} Duration includes any stated escalation. “Not verified” marks a detail we could not confirm.</caption>
                  <thead><tr>{["Study and population", "Route", "Amount or range", "Frequency", "Duration", "Evidence and sources", "Confidence and verification"].map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
                  <tbody>{groups[key].map(r => (
                    <tr key={r.id}>
                      <th scope="row" className="min-w-52">{r.study}<span className="mt-1 block font-normal text-ink">{r.population}</span>
                        {r.shows && <span className="mt-2 block text-xs font-normal text-muted"><span className="font-medium text-ink/80">Shows:</span> {r.shows}</span>}
                        {r.not_shown && <span className="mt-1 block text-xs font-normal text-muted"><span className="font-medium text-ink/80">Doesn&apos;t show:</span> {r.not_shown}</span>}
                      </th>
                      <Cell label="Route">{r.route}</Cell><Cell label="Amount"><strong className="tabular-nums">{amounts[r.id]}</strong></Cell>
                      <Cell label="Frequency">{r.frequency ?? "Not verified"}</Cell><Cell label="Duration">{r.duration ?? "Not verified"}</Cell>
                      <Cell label="Evidence"><Link href={"/peptides/" + p.slug + "#evidence"}>Tier {r.tier}</Link>
                        {[r.source_id, r.second_source_id].map(id => id && <div key={id}><Citation source={sources.get(id)!} /></div>)}
                      </Cell>
                      <Cell label="Verification">
                        
                        <span title={CONFIDENCE[r.confidence]?.[1]} className={"inline-block rounded-md px-2 py-1 text-xs font-medium " + (r.confidence === "contested" ? "bg-caution/10 text-caution" : "bg-plum-050 text-plum")}>{CONFIDENCE[r.confidence]?.[0] ?? r.confidence}</span>
                        <span className="mt-1 block text-xs text-muted">{CONFIDENCE[r.confidence]?.[1]}</span>
                        <time className="mt-2 block whitespace-nowrap text-xs text-muted">{r.verified_at}</time>
                      </Cell>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </>}
          </details>
        </section>
      ))}
      {formulations.length > 0 && <section id="formulations" className="mt-10 scroll-mt-28">
        <h2 className="font-serif text-3xl text-plum">Label formulations</h2>
        <p className="mt-2 max-w-prose">The approved products differ in vial content and labeled concentration and are not interchangeable. Preparation is set by each product&apos;s label; follow the source link.</p>
        <div className={frame} tabIndex={0} role="region" aria-label="Formulation records">
          <table className={table + " lg:min-w-[760px]"}>
            <caption className="caption-bottom p-4 text-left text-xs text-muted">{notice}</caption>
            <thead><tr>{["Formulation", "Vial", "Labeled concentration", "Source"].map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
            <tbody>{formulations.map(f => <tr key={f.id}>
              <th scope="row">{f.formulation}</th><Cell label="Vial">{f.vial_mg} mg</Cell>
              <Cell label="Concentration">{f.resulting_mg_per_ml} mg/mL</Cell>
              <Cell label="Source"><Citation source={sources.get(f.source_id)!} /></Cell>
            </tr>)}</tbody>
          </table>
        </div>
      </section>}
      <footer className="mt-12 border-t border-line pt-6"><Link className={link} href={"/peptides/" + p.slug}>Read the full {p.name} evidence and safety review →</Link></footer>
    </main>
  );
}
