import type { Sequence } from "./peptides";

// B2 has a single source per diagram. Its locator covers the entire graphic
// and caption. Pin the reviewed text so an editorial change requires rechecking.
export type Diagram =
  | { kind: "backbone"; numbering: string; first: number; last: number;
      sites: readonly [number, number]; change: "Modified" | "Aib"; attachment: number;
      connector: string; lipid: string; end?: string }
  | { kind: "termini"; core: string; cap: string; end: string }
  | { kind: "ring"; end: "Free acid" | "Amide" };

type Structure = {
  basedOn: Required<Sequence>;
  locator: string;
  caption: string;
  diagram: Diagram;
};

const structures: Readonly<Partial<Record<string, Structure>>> = {
  "semaglutide": {
    basedOn: {
      residues: "GLP-1(7-37) backbone with Aib8, Arg34, and a C18 di-acid on Lys26",
      note: "A modified analog of human GLP-1, not a natural sequence: Aib at position 8 resists DPP-4, and the acylation on Lys26 binds albumin for a ~1-week half-life. Not cleanly representable as plain one-letter code.",
      source: {
        label: "FDA label – Ozempic (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2017/209637lbl.pdf",
      },
    },
    locator: "Ozempic label · §11, p. 11",
    caption: "GLP-1 positions 8 and 34 are modified. A spacer connects Lys26 to a C18 fatty diacid.",
    diagram: {
      kind: "backbone", numbering: "GLP-1 numbering", first: 7, last: 37,
      sites: [8, 34], change: "Modified", attachment: 26,
      connector: "Spacer", lipid: "C18 fatty diacid",
    },
  },
  "tirzepatide": {
    basedOn: {
      residues: "39-residue GIP-based backbone with Aib at positions 2 and 13, a C20 di-acid on Lys20, and a C-terminal amide",
      note: "A synthetic dual agonist containing non-natural residues and acylation – not representable as plain one-letter code.",
      source: {
        label: "FDA label – Mounjaro (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2022/215866s000lbl.pdf",
      },
    },
    locator: "Mounjaro label · §11, p. 9",
    caption: "The 39-residue chain includes Aib at positions 2 and 13. A linker connects Lys20 to a C20 fatty diacid. The C-terminus is amidated.",
    diagram: {
      kind: "backbone", numbering: "GIP-based analog · 39 residues", first: 1, last: 39,
      sites: [2, 13], change: "Aib", attachment: 20,
      connector: "Linker", lipid: "C20 fatty diacid", end: "Amide",
    },
  },
  "tesamorelin": {
    basedOn: {
      residues: "Human GHRH(1-44) with an N-terminal trans-3-hexenoyl cap and C-terminal amide",
      note: "The acyl cap protects against DPP-4 cleavage and is the load-bearing structural feature.",
      source: {
        label: "FDA label – Egrifta SV (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s012s013lbl.pdf",
      },
    },
    locator: "Egrifta SV label · §11, p. 9",
    caption: "A hexenoyl cap attaches to the first tyrosine of the 44-residue chain. The other end is amidated.",
    diagram: {
      kind: "termini", core: "Human GRF · 44 residues", cap: "Hexenoyl", end: "Amide",
    },
  },
  "bremelanotide": {
    basedOn: {
      residues: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-OH",
      note: "A cyclic lactam heptapeptide with N-acetylation, non-natural Nle, and a D-Phe. It differs from melanotan II only by a C-terminal free acid (vs amide).",
      source: {
        label: "FDA label – Vyleesi (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210557s000lbl.pdf",
      },
    },
    locator: "Vyleesi label · §11, p. 8",
    caption: "Six of seven residues form the ring. Acetylated Nle sits outside it. The C-terminus is a free acid.",
    diagram: {
      kind: "ring", end: "Free acid",
    },
  },
  "melanotan-ii": {
    basedOn: {
      residues: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-NH₂",
      note: "A cyclic lactam heptapeptide; identical to bremelanotide except for a C-terminal amide (vs free acid).",
      source: {
        label: "Dorr et al., 1996 (Life Sci, Phase I)",
        href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
      },
    },
    locator: "Dorr et al. · Abstract",
    caption: "Six of seven residues form the ring. Acetylated Nle sits outside it. The C-terminus is an amide.",
    diagram: {
      kind: "ring", end: "Amide",
    },
  },
};

export function reviewedStructure(slug: string, sequence: Sequence) {
  if (!Object.hasOwn(structures, slug)) return null;
  const record = structures[slug];
  if (!record) return null;
  const { basedOn } = record;
  if (sequence.residues !== basedOn.residues || sequence.note !== basedOn.note ||
      sequence.source?.href !== basedOn.source.href || sequence.source.label !== basedOn.source.label) {
    return null;
  }
  return record;
}
