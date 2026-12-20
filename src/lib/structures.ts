import type { Sequence, Source } from "./peptides";

// Pin the reviewed text so an editorial change requires rechecking.
// A diagram can cite a more specific source than the original sequence note.
export type Diagram =
  | { kind: "backbone"; numbering: string; first: number; last: number;
      sites: readonly [number, number]; changes: readonly ["Modified", "Modified"] | readonly ["Aib", "Aib" | "αMeL"]; attachment: number;
      connector: string; lipid: string; end?: string }
  | { kind: "termini"; core: string; cap: string; end: string }
  | { kind: "bridged"; core: string; bridge: readonly [number, number]; lipid: string; linker: string }
  | { kind: "extended"; core: string; extension: string; group: string }
  | { kind: "ring"; end: "Free acid" | "Amide" };

type Structure = {
  basedOn: Required<Sequence>;
  diagramSource?: Source;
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
      sites: [8, 34], changes: ["Modified", "Modified"], attachment: 26,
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
      sites: [2, 13], changes: ["Aib", "Aib"], attachment: 20,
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
  "retatrutide": {
    basedOn: {
      residues: "39-residue engineered peptide on a GIP-like backbone, with Aib substitutions and a C20 fatty-diacid side chain on a lysine linker",
      note: "Lilly's published structure (LY3437943). Described rather than spelled out: not letter-verified against a primary sequence database.",
      source: {
        label: "Doggrell, 2023 (Expert Opin Investig Drugs)",
        href: "https://pubmed.ncbi.nlm.nih.gov/37086147/",
      },
    },
    diagramSource: {
      label: "Li et al., 2024",
      href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/#Fig1",
    },
    locator: "Fig. 1g",
    caption: "The 39-residue chain contains Aib at position 2 and α-methylleucine (αMeL) at position 13. A linker connects Lys17 to a fatty diacid.",
    diagram: {
      kind: "backbone", numbering: "Retatrutide · 39 residues", first: 1, last: 39,
      sites: [2, 13], changes: ["Aib", "αMeL"], attachment: 17,
      connector: "Linker", lipid: "Fatty diacid",
    },
  },
  "cagrilintide": {
    basedOn: {
      residues: "37-residue amylin analog with stabilizing substitutions and a C20 fatty-diacid side chain",
      note: "Described rather than spelled out: the exact substitutions are in the sponsor's chemistry papers and have not been letter-verified here.",
      source: {
        label: "Lau et al., 2021 (Lancet, Phase 2)",
        href: "https://pubmed.ncbi.nlm.nih.gov/34798060/",
      },
    },
    diagramSource: {
      label: "Cao et al., 2025",
      href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11982234/#Fig1",
    },
    locator: "Fig. 1a and text",
    caption: "A disulfide bridge joins Cys2 and Cys7. A γ-glutamyl linker connects the N-terminus to a C20 fatty diacid. The 37-residue chain ends in an amide.",
    diagram: {
      kind: "bridged", core: "Amylin analog · 37 residues", bridge: [2, 7],
      lipid: "C20 fatty diacid", linker: "γGlu linker",
    },
  },
  "cjc-1295": {
    basedOn: {
      residues: "Modified GRF(1-29): D-Ala2, Gln8, Ala15, Leu27 substitutions, plus a DAC albumin-binding group",
      note: "'CJC-1295 with DAC' (long-acting) and DAC-free 'modified GRF 1-29' (~30-minute action) are two distinct molecules that are often conflated.",
      source: {
        label: "Teichman et al., 2006 (J Clin Endocrinol Metab)",
        href: "https://pubmed.ncbi.nlm.nih.gov/16352683/",
      },
    },
    diagramSource: {
      label: "Jetté et al., 2005",
      href: "https://pubmed.ncbi.nlm.nih.gov/15817669/",
    },
    locator: "Abstract",
    caption: "The GRF(1–29) core has four substitutions. An added lysine derivative at the C-terminus carries the albumin-binding group. This schematic shows CJC-1295 with DAC.",
    diagram: {
      kind: "extended", core: "GRF(1–29)", extension: "Lys derivative",
      group: "Albumin-binding group",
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
