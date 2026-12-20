import { renderToStaticMarkup } from "react-dom/server";
import { TIERS, type Tier } from "./evidence";

const codes = new Set([
  "Ala", "Arg", "Asn", "Asp", "Cys", "Gln", "Glu", "Gly", "His", "Ile",
  "Leu", "Lys", "Met", "Phe", "Pro", "Ser", "Thr", "Trp", "Tyr", "Val",
  "Aib", "Nle", "2-Nal", "2-Me-Trp",
]);

// Accept only complete linear sequences. Never extract fragments from prose
// or flatten a ring. Terminal groups are annotations, not residue positions.
function parseSequence(text: string) {
  const chain = text.replace(/^Ac-/, "").replace(/-NH₂$/, "");
  if (/^[ACDEFGHIKLMNPQRSTVWY]+$/.test(chain)) return [...chain];

  const residues = chain.match(/(?:D-)?(?:2-Nal|2-Me-Trp|[A-Z][a-z]{2})/g);
  if (!residues || residues.join("-") !== chain) return null;
  return residues.every(code => codes.has(code.replace(/^D-/, ""))) ? residues : null;
}

// Pages Router hydrates the page. Keep the parser and tile renderer in
// getServerSideProps and pass only React-escaped static markup to the page.
export function sequenceStrip(text: string, tier: Tier | null) {
  const residues = parseSequence(text);
  if (!residues) return null;
  const colors = tier ? TIERS[tier].className : "bg-surface text-plum ring-line";
  return renderToStaticMarkup(
    <span className="my-2 flex flex-wrap gap-1 font-mono text-sm font-medium">
      {residues.map((residue, position) => (
        <span
          key={position}
          className={`grid h-8 min-w-7 place-items-center rounded-md px-1.5 ring-1 ring-inset ${colors}`}
        >
          {residue}
        </span>
      ))}
    </span>,
  );
}
