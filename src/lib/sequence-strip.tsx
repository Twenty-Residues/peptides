import { renderToStaticMarkup } from "react-dom/server";
import { Anatomy, residueInfo, type Feature } from "./anatomy";
import { TIERS, type Tier } from "./evidence";
import { parseSequence } from "./sequence";

// Server only. Count positions within the displayed chain, excluding caps.
export function sequenceStrip(text: string, tier: Tier | null) {
  const parsed = parseSequence(text);
  if (parsed.kind === "prose") return null;
  const colors = tier ? TIERS[tier].className : "bg-surface text-plum ring-line";
  const features: Feature[] = [];
  const { residues } = parsed;
  for (let start = 0; start < residues.length;) {
    const code = residues[start];
    let end = start + 1;
    while (end < residues.length && residues[end] === code) end++;
    if (end - start < 3) end = start + 1;
    const count = end - start;
    const { name, detail } = residueInfo(code);
    const range = count > 1 ? `${start + 1}–${end}` : start + 1;
    const tiles = residues.slice(start, end).map((residue, index) => (
      <span key={index} data-residue={residue}
        className={`grid h-9 min-w-8 place-items-center rounded-md px-1.5 font-mono text-sm font-medium ring-1 ring-inset ${colors}`}>
        {residue}
      </span>
    ));
    features.push({
      tile: count > 1 ? <span data-run={count} className="flex gap-1 border-b-2 border-current pb-0.5">{tiles}</span> : tiles,
      title: `${name} · ${range} of ${residues.length}`,
      detail: (count > 1 ? `The underline marks ${count} consecutive residues of this type. ` : "") + detail,
    });
    start = end;
  }
  if (text.startsWith("Ac-")) features.unshift({
    tile: "Ac", title: "Acetyl cap", detail: "This group attaches to the start of the chain and does not count as a residue.",
  });
  if (text.endsWith("-NH₂")) features.push({
    tile: "NH₂", title: "C-terminal amide", detail: "The chain ends in an amide group. This does not add a residue.",
  });
  return renderToStaticMarkup(
    <Anatomy features={features} prompt="Select a tile to explore the sequence" />,
  );
}
