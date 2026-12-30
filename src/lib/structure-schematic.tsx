import { renderToStaticMarkup } from "react-dom/server";
import { Anatomy, sites } from "./anatomy";
import type { Sequence } from "./peptides";
import { reviewedStructure, type Diagram } from "./structures";

// Feature numbers follow the one-based order of the radio labels from sites().
// A feature may span multiple marks, such as the two ends of a bridge.
function tile(x: number, y: number, width: number, label: string, feature?: number) {
  return (
    <g data-feature={feature}>
      <rect x={x - width / 2} y={y - 16} width={width} height={32} rx="7"
        fill="var(--surface)" stroke="var(--plum-500)" />
      <text x={x} y={y} className="font-mono" fill="var(--plum)">
        {label}
      </text>
    </g>
  );
}

function Drawing({ diagram: d }: { diagram: Diagram }) {
  if (d.kind === "ring") {
    // Both reviewed heptapeptides share this Asp–Lys ring. The acetylated
    // norleucine is outside the loop and the terminal groups differ.
    return <>
      <path d="M43 52V100H119L176 44L266 72V158L176 188L119 150H44V200" />
      <path data-feature="2" d="M119 100V150 M97 226H125" strokeDasharray="4 4" />
      {tile(43, 52, 74, "Acetyl")}
      {tile(43, 100, 52, "Nle", 1)}
      {tile(119, 100, 50, "Asp", 2)}
      {tile(176, 44, 52, "His")}
      {tile(266, 72, 68, "D-Phe", 3)}
      {tile(266, 158, 52, "Arg")}
      {tile(176, 188, 54, "Trp")}
      {tile(119, 150, 50, "Lys", 2)}
      {tile(44, 200, 84, d.end, 4)}
      <text x="190" y="114">6 in ring</text>
      <text x="190" y="134">7 total</text>
      <text x="185" y="226">Ring closure</text>
    </>;
  }
  if (d.kind === "termini") {
    return <>
      <text x="170" y="27">{d.core}</text>
      <path d="M55 96H145 M205 96H300" />
      {tile(50, 96, 92, d.cap, 1)}
      {tile(134, 96, 54, "Tyr1", 1)}
      <text x="173" y="96">…</text>
      {tile(217, 96, 62, "Leu44", 2)}
      {tile(300, 96, 68, d.end, 2)}
      <text x="55" y="137">N-terminus</text>
      <text x="295" y="137">C-terminus</text>
    </>;
  }
  if (d.kind === "bridged") {
    const [from, to] = d.bridge;
    return <>
      <text x="170" y="21">{d.core}</text>
      <text x="129" y="51">Disulfide bridge</text>
      <path data-feature="1" d="M89 105V82Q89 68 103 68H155Q169 68 169 82V105" />
      <path d="M24 105H89 M24 105V197H103" />
      <path d="M89 105H169" strokeDasharray="3 3" />
      <circle cx="24" cy="105" r="4" />
      {tile(89, 105, 62, `Cys${from}`, 1)}
      {tile(169, 105, 62, `Cys${to}`, 1)}
      <text x="224" y="105">…</text>
      {tile(289, 105, 76, "Amide", 3)}
      <text x="68" y="141">N-terminus</text>
      <text x="289" y="141">C-terminus</text>
      <text data-feature="2" x="78" y="174">{d.linker}</text>
      {tile(173, 197, 156, d.lipid)}
    </>;
  }
  if (d.kind === "extended") {
    return <>
      <text x="170" y="21">CJC-1295 with DAC</text>
      <text x="83" y="59">Modified core</text>
      <text x="249" y="59">C-terminal addition</text>
      <path d="M83 97H249V183H170" />
      {tile(83, 97, 124, d.core, 1)}
      {tile(249, 97, 144, d.extension, 2)}
      <text x="83" y="138">4 substitutions</text>
      {tile(170, 183, 212, d.group, 2)}
    </>;
  }
  const position = (site: number) => 20 + 300 * (site - d.first) / (d.last - d.first);
  const branch = position(d.attachment);
  return <>
    <text x="170" y="20">{d.numbering}</text>
    <path d={`M20 96H320 M20 90V102 M320 90V102 M${branch} 96V176`} />
    <text x="20" y="120">{d.first}</text>
    <text x="320" y="120">{d.last}</text>
    {d.sites.map((site, index) => {
      const x = position(site);
      const change = d.changes[index];
      const named = change !== "Modified";
      const center = named ? Math.max(38, x) : Math.max(51, Math.min(289, x));
      return <g key={site}>
        <path d={`M${x} 96L${center} 69`} />
        <circle cx={x} cy="96" r="4" />
        {tile(center, 53, named ? 60 : 80, named ? `${change}${site}` : `Pos. ${site}`, index + 1)}
        {!named && <text x={center + (x < 70 ? 19 : x > 270 ? -19 : 0)} y="120">{change}</text>}
      </g>;
    })}
    {tile(branch, 96, 68, `Lys${d.attachment}`, 3)}
    <text x={branch + 36} y="140">{d.connector}</text>
    {tile(branch, 176, 158, d.lipid, 3)}
    {d.end && <text x="302" y="142">{d.end}</text>}
    <text x="170" y="215">Selected sites only</text>
  </>;
}

// Only getServerSideProps calls this. Keep HTML phrasing content inside
// the existing sequence paragraph and leave the caption accessible.
export function structureSchematic(slug: string, sequence: Sequence) {
  const record = reviewedStructure(slug, sequence);
  if (!record) return null;
  const { diagram, caption, locator, basedOn } = record;
  const height = diagram.kind === "ring" ? 244 : diagram.kind === "termini" ? 162 : 236;
  return renderToStaticMarkup(
    <span className="structure-map block">
    <span className="mb-4 grid max-w-3xl gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-2 sm:items-center sm:p-4">
      <svg aria-hidden="true" viewBox={`0 0 340 ${height}`} width="340" height={height}
        className="mx-auto h-auto w-full max-w-sm rounded-lg bg-background"
        textAnchor="middle" dominantBaseline="central" fontSize="14" fill="var(--plum)">
        <g className="[&_path]:fill-none [&_path]:stroke-plum-500 [&_path]:stroke-2">
          <Drawing diagram={diagram} />
        </g>
      </svg>
      <span className="block leading-relaxed text-ink">
        <span className="mb-1 block font-medium text-plum">Structure schematic</span>
        {caption}
        <a className="mt-2 block text-plum-500 underline underline-offset-4"
          href={basedOn.source.href} target="_blank" rel="noopener noreferrer">
          {locator}<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </span>
    </span>
    <Anatomy features={sites(diagram)} prompt="Select a structural feature" />
    </span>,
  );
}
