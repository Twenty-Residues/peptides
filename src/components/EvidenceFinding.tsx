import type { ResolvedGlance } from "../lib/resolve-glance";

const icons = {
  human: "M15 20v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 6.6M18 14a5 5 0 0 1 4 5v1",
  trial: "M8 4H5v17h14V4h-3M9 2h6v4H9zM9 11h6M9 15h4",
  region: "M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18",
  longTerm: "M12 3 3 7v5q1 6 9 10 8-4 9-10V7zM7 12h3l1-3 2 6 1-3h3",
  reproduction: "M12 21 3.5 12.2A5.7 5.7 0 0 1 12 5a5.7 5.7 0 0 1 8.5 7.2Z",
  interactions: "M3 7h17l-4-4m4 4-4 4M21 17H4l4 4m-4-4 4-4",
  notice: "M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M12 7v6m0 3v.2",
  down: "M12 3v17m-6-6 6 6 6-6",
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden className="size-4 shrink-0" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

export function Finding({ line, monograph }: {
  line: ResolvedGlance["human"];
  monograph?: { name: string; slug: string };
}) {
  const page = monograph ? `/peptides/${monograph.slug}` : "";
  // Keep short citations together with the preceding word on small screens.
  const last = line.text.lastIndexOf(" ") + 1;
  return <>{line.text.slice(0, last)}<span className="whitespace-nowrap">
    {line.text.slice(last)}{" "}
    {line.citations.map(n => (
      <a key={n} href={`${page}#ref-${n}`}
        aria-label={monograph ? `${monograph.name} source ${n}` : `Source ${n}`}
        className="inline-block min-w-6 text-center text-xs leading-6 font-medium text-plum-500 underline underline-offset-2 hover:text-plum">
        [{n}]
      </a>
    ))}
  </span></>;
}
