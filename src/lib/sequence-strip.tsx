import { renderToStaticMarkup } from "react-dom/server";
import { TIERS, type Tier } from "./evidence";
import { parseSequence } from "./sequence";

// Pages Router hydrates the page. Keep the parser and tile renderer in
// getServerSideProps and pass only React-escaped static markup to the page.
export function sequenceStrip(text: string, tier: Tier | null) {
  const parsed = parseSequence(text);
  if (parsed.kind === "prose") return null;
  const colors = tier ? TIERS[tier].className : "bg-surface text-plum ring-line";
  const tiles = [];
  const { residues } = parsed;
  for (let start = 0; start < residues.length;) {
    let end = start + 1;
    while (end < residues.length && residues[end] === residues[start]) end++;
    const run = residues.slice(start, end).map((residue, index) => (
      <span
        key={start + index}
        className={`grid h-8 min-w-7 place-items-center rounded-md px-1.5 ring-1 ring-inset ${colors}`}
      >
        {residue}
      </span>
    ));
    if (run.length >= 3) {
      tiles.push(
        <span
          key={start}
          data-run={run.length}
          className="flex max-w-full flex-wrap gap-1 border-b-2 border-current pb-0.5"
        >
          {run}
        </span>,
      );
    } else {
      tiles.push(...run);
    }
    start = end;
  }
  return renderToStaticMarkup(
    <span aria-hidden="true" className="my-2 flex flex-wrap items-start gap-1 font-mono text-sm font-medium">
      {tiles}
    </span>,
  );
}
