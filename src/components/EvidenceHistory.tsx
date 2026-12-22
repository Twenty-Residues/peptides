import { renderToStaticMarkup } from "react-dom/server";
import { resolveTimeline } from "@/lib/evidence-timeline";
import type { Peptide } from "@/lib/peptides";
import { historyFor } from "@/lib/evidence-history";

type History = NonNullable<ReturnType<typeof historyFor>>;

type Timeline = NonNullable<ReturnType<typeof resolveTimeline>>;

function timelineLabel(events: Timeline) {
  if (events.some(e => e.kind.startsWith("FDA "))) return "Selected publications and FDA actions";
  if (events.some(e => e.kind === "Registry results")) return "Selected publications and registry results";
  if (events.some(e => e.kind === "Registry posting")) return "Selected publications and registry postings";
  const publications = [
    "Diagnostic study", "Volunteer study", "Surgical study", "Animal study",
    "Safety report", "Clinical study", "Cell study", "Narrative review", "Laboratory study",
  ];
  return events.every(e => publications.includes(e.kind))
    ? "Selected publications"
    : "Selected publications and label revisions";
}

function TimelineList({ events }: { events: Timeline }) {
  return (
    <ol data-timeline="" aria-label={timelineLabel(events)} className="ml-2 min-w-0">
      {events.map(({ source, date, kind, warning, title, text, citations }) => {
        const stamp = date.length === 4 ? date : new Date(date).toLocaleDateString("en-US", {
          month: "short", year: "numeric", day: date.length === 10 ? "numeric" : undefined, timeZone: "UTC",
        });
        return (
          <li key={source} className="relative border-l-2 border-line pb-6 pl-6 last:border-transparent last:pb-0">
            <span aria-hidden="true" className={`absolute -left-[11px] top-0 grid size-5 place-items-center rounded-full text-xs font-bold ring-4 ring-surface ${
              warning ? "bg-caution-bg text-caution border border-caution-ring" : "bg-plum-050 text-plum-500"
            }`}>{warning ? "!" : "●"}</span>
            <p className="flex flex-wrap items-center gap-x-3 text-sm font-medium">
              <time dateTime={date} className="font-mono text-plum">{stamp}</time>
              <span className={warning ? "text-caution" : "text-plum-500"}>{kind}</span>
            </p>
            <h3 className="mt-1 font-serif text-lg leading-snug text-plum">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {text}{" "}
              {citations.map(n => <a key={n} href={`#ref-${n}`} aria-label={`Source ${n}`}
                className="inline-block min-w-6 text-center text-xs leading-6 text-plum-500 underline underline-offset-4">[{n}]</a>)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function EvidenceHistory({ history, events }: { history: History; events: Timeline | null }) {
  const { date, kind, title, summary, current, links, correction } = history;
  const link = "text-sm font-medium text-plum-500 underline underline-offset-4 hover:text-plum-600";
  const editorial = (
    <>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded-full bg-plum-050 px-3 py-1 font-medium text-plum-600">{kind}</span>
        <span className="text-muted">
          Entry updated <time dateTime={date}>{new Date(date).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
          })}</time>
        </span>
      </div>
      <h3 className="mt-4 font-serif text-xl text-plum">{title}</h3>
      <p className="mt-2 text-ink">{summary}</p>
    </>
  );
  return (
    <>
      <h2 id="history-title" className="font-serif text-2xl text-plum">Selected evidence history</h2>
      <div className={`mt-4 rounded-2xl border border-line bg-surface p-5 sm:p-7 ${events ? "grid gap-7 lg:grid-cols-[2fr_3fr]" : ""}`.trim()}>
        {events && (
          <div className="rounded-xl bg-plum-050 p-4">
            <h3 className="text-sm font-medium text-plum-500">Current evidence</h3>
            <p className="mt-2 text-ink">{current}</p>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {links.map(({ label, number }) => <a key={number} className={link} href={`#ref-${number}`}>{label} [{number}]</a>)}
            </div>
          </div>
        )}
        {events && <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><TimelineList events={events} /></div>}
        {events ? <div className="border-t border-line pt-4">{editorial}</div> : editorial}
        {!events && <>
          <div className="mt-5 border-l-2 border-plum-500 pl-4">
            <h4 className="text-sm font-medium text-plum-500">Current evidence</h4>
            <p className="mt-1 text-ink">{current}</p>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {links.map(({ label, number }) => (
              <li key={number}>
                <a className={link} href={`#ref-${number}`}>{label} [{number}]</a>
              </li>
            ))}
          </ul>
        </>}
        {correction && (
          <p className={`border-t border-line pt-3 text-sm text-muted ${events ? "lg:col-span-2" : "mt-4"}`}>
            {correction.reason} ·{" "}
            <a className={link} href={`https://clinicaltrials.gov/study/${correction.excluded}`}>
              Excluded study {correction.excluded}
            </a>
          </p>
        )}
      </div>
    </>
  );
}

// The Pages Router only receives escaped markup and archive metadata.
export function historySnapshot(p: Peptide) {
  const history = historyFor(p);
  if (!history) return null;
  let events: Timeline | null = null;
  try {
    events = resolveTimeline(p);
  } catch (error) {
    console.error(error);
  }
  return {
    date: history.date, correction: history.correction,
    html: renderToStaticMarkup(<EvidenceHistory history={history} events={events} />),
  };
}
