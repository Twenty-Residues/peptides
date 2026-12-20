export type ParsedSequence =
  | { kind: "one-letter"; residues: string[] }
  | { kind: "three-letter"; residues: string[] }
  | { kind: "prose"; text: string };

const codes = new Set([
  "Ala", "Arg", "Asn", "Asp", "Cys", "Gln", "Glu", "Gly", "His", "Ile",
  "Leu", "Lys", "Met", "Phe", "Pro", "Ser", "Thr", "Trp", "Tyr", "Val",
  "Aib", "Nle", "2-Nal", "2-Me-Trp",
]);

// Accept only complete linear sequences. Never extract fragments from prose
// or flatten a ring. Terminal groups are annotations, not residue positions.
export function parseSequence(input: string): ParsedSequence {
  const chain = input.replace(/^Ac-/, "").replace(/-NH₂$/, "");
  if (/^[ACDEFGHIKLMNPQRSTVWY]+$/.test(chain)) {
    return { kind: "one-letter", residues: [...chain] };
  }

  const residues = chain.match(/(?:D-)?(?:2-Nal|2-Me-Trp|[A-Z][a-z]{2})/g);
  if (
    residues &&
    residues.join("-") === chain &&
    residues.every(code => codes.has(code.replace(/^D-/, "")))
  ) {
    return { kind: "three-letter", residues };
  }
  return { kind: "prose", text: input };
}
