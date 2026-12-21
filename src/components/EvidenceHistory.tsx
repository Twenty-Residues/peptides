import type { historyFor } from "@/lib/evidence-history";

type History = NonNullable<ReturnType<typeof historyFor>>;

export function EvidenceHistory({ history }: { history: History }) {
  const { date, kind, title, summary, current, links, correction } = history;
  const link = "text-sm font-medium text-plum-500 underline underline-offset-4 hover:text-plum-600";
  return (
    <section id="evidence-history" aria-labelledby="history-title" className="mt-14 scroll-mt-24">
      <h2 id="history-title" className="font-serif text-2xl text-plum">Selected evidence history</h2>
      <div className="mt-4 rounded-2xl border border-line bg-surface p-5 sm:p-7">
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
        {correction && (
          <p className="mt-4 border-t border-line pt-3 text-sm text-muted">
            {correction.reason} ·{" "}
            <a className={link} href={`https://clinicaltrials.gov/study/${correction.excluded}`}>
              Excluded study {correction.excluded}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
