import { renderToStaticMarkup } from "react-dom/server";
import type { Entry } from "../../data/regions";
import { statusGloss } from "../lib/copy";
import { TIERS, type Tier } from "../lib/evidence";
import { snapshot, type Peptide, type Snapshot } from "../lib/peptides";
import { glanceFor, type ResolvedGlance } from "../lib/resolve-glance";
import { studyMapFor, type StudyMapData } from "../lib/study-map";
import { StudyMap } from "./StudyMap";
import { Finding, Icon } from "./EvidenceFinding";

type Props = {
  snap: Snapshot;
  entry: Entry;
  label: string;
  reviewed: string;
  overdue: boolean;
  glance: ResolvedGlance;
  map: StudyMapData | null;
};

function EvidenceGlance({ snap, entry, label, reviewed, overdue, glance: g, map }: Props) {
  const date = new Date(reviewed + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
  const status = <>
    <a href="#regulatory" className="font-medium text-plum-500 underline underline-offset-4 hover:text-plum">
      {entry.region} {entry.status === "unknown" ? "prescription status unverified" : label.toLowerCase()}
    </a>
    {entry.detail && <> · {entry.detail}</>}
    {g.context?.scope === entry.region && <>{entry.detail ? " " : ". "}<Finding line={g.context} /></>}
  </>;
  const rows = [
    ["human", "Human research"],
    ["trial", "Controlled trials"],
    ["region", "Medicine status"],
    ["longTerm", "Long-term safety"],
    ["reproduction", "Reproductive health"],
    ["interactions", "Drug interactions"],
  ] as const;
  const tier = snap.floor;
  return (
    <section id="glance" aria-labelledby="glance-title"
      className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface text-sm shadow-sm">
      <div className="flex flex-col items-start gap-2 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h2 id="glance-title" className="text-xl font-medium sm:text-2xl">Evidence at a glance</h2>
        {tier && <div className="flex items-center gap-2 text-xs text-muted">
          Strongest claim
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium ring-1 ring-inset ${TIERS[tier].className}`}>
            <span className="font-mono">T{tier}</span> {TIERS[tier].short}
          </span>
        </div>}
      </div>
      {map && <StudyMap map={map} />}
      {!map && g.notices.length > 0 && (
        <div className="border-b border-line bg-caution-bg px-4 py-3 sm:px-6">
          <strong className="mb-1 flex items-center gap-2 font-semibold text-caution">
            <Icon name="notice" /> Publication history
          </strong>
          {g.notices.map(line => <span key={line.text}><Finding line={line} />{" "}</span>)}
        </div>
      )}
      <dl className="divide-y divide-line px-4 sm:px-6">
        {rows.map(([key, title]) => map && (key === "human" || key === "trial") ? null : (
          <div key={key} className="grid gap-1 py-3 sm:grid-cols-[11.5rem_1fr] sm:gap-3">
            <dt className="flex items-start gap-2 font-semibold text-plum">
              <span className="mt-0.5 text-plum-500"><Icon name={key} /></span>{title}
            </dt>
            <dd className="text-pretty leading-relaxed">
              {key === "region" ? status : <Finding line={g[key]} />}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-x-3 border-t border-line px-4 text-xs font-semibold text-plum-500 sm:gap-x-6 sm:px-6 sm:text-sm">
        {[
          ["evidence", "Evidence"], ["safety", "Safety"],
          ["references", `${snap.references} ${snap.references === 1 ? "source" : "sources"}`],
        ].map(([id, title]) => (
          <a key={id} className="flex min-h-11 items-center gap-1 hover:underline" href={`#${id}`}>
            {title} <Icon name="down" />
          </a>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-background px-4 py-3 text-xs text-muted sm:px-6">
        {snap.totalClaims > 0 && (
          <details className="leading-relaxed open:w-full">
            <summary className="cursor-pointer py-1 font-medium text-plum-500 hover:underline">
              {snap.humanClaims} of {snap.totalClaims} claims at Tier 1 or 2
            </summary>
            Counts exclude regulatory claims. They describe statements on this page.
            Human observations can qualify without testing treatment. The strongest tier
            describes one claim. It cannot establish overall safety or approval.
          </details>
        )}
        <span>Editorial review · <time dateTime={reviewed}>{date}</time>
          {overdue && <strong className="ml-2 text-caution">Review overdue</strong>}
        </span>
      </div>
    </section>
  );
}

// Render both layouts on the server, as with sequenceStrip. Only escaped
// markup for this monograph and region crosses the Pages Router boundary.
export function researchSnapshot(p: Peptide, entry: Entry, label: string, floor: Tier | null, overdue: boolean) {
  const snap = snapshot(p);
  const glance = glanceFor(p);
  if (glance) {
    return {
      headerTier: null,
      html: renderToStaticMarkup(
        <EvidenceGlance snap={snap} entry={entry} label={label} reviewed={p.reviewed} overdue={overdue}
          glance={glance} map={studyMapFor(p, glance)} />
      ),
    };
  }

  const { region } = entry;
  const gloss = statusGloss(floor, p.regulatory?.status ?? null);
  const html = renderToStaticMarkup(
    <>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {[
          { k: "Cited sources", v: String(snap.references) },
          {
            k: "Claims with human data",
            v: `${snap.humanClaims} of ${snap.totalClaims}`,
          },
          {
            k: "Best evidence",
            v: floor ? `Tier ${floor} · ${TIERS[floor].short}` : "—",
          },
          {
            k: "Regulatory status",
            v: <a href="#regulatory" className="inline-block rounded-full bg-plum-050 px-2.5 py-1 font-sans text-xs font-semibold text-plum hover:underline">
              {region} · {label}
            </a>,
          },
        ].map((s) => (
          <div key={s.k} className="bg-surface px-4 py-3">
            <dt className="text-xs font-medium tracking-wide text-muted uppercase">
              {s.k}
            </dt>
            <dd className="mt-0.5 font-serif text-lg text-plum">{s.v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-2 max-w-prose text-xs leading-relaxed text-muted">
        Counts describe the claims on this page, not the size or quality of
        the research behind them. Compare entries by tier, not by count.
      </p>
      {gloss && (
        <p className="mt-1 max-w-prose text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink/75">Badge vs. status:</span>{" "}
          {gloss} The badge grades the evidence; the status is the legal record.
        </p>
      )}
    </>
  );
  return { headerTier: floor, html };
}
