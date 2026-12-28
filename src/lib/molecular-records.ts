import type { Sequence, Source } from "./peptides";

export type ExperimentalModel = {
  accession: string;
  source: Source;
  paper: Source;
  receptor: string;
  method: "Cryo-EM";
  resolution: number;
  chain: string;
  start: number;
  modeled: number;
  numbering: string;
  limitations: string;
  image: string;
  coordinateSha256: string;
  imageSha256: string;
};

export type MolecularRecord = {
  /** The catalog representation that this chemical identity was matched to. */
  sequenceText: string;
  sequenceNote: string;
  sequenceSourceHref?: string;
  sequenceSourceLabel?: string;
  form: string;
  residueCount: number;
  formula: string;
  /** Average molar mass, computed for the specified PubChem form, not a sample. */
  molarMass: string;
  pubchem: Source;
  caveat?: string;
  models?: readonly ExperimentalModel[];
};

const records: Readonly<Partial<Record<string, MolecularRecord>>> = {
  semaglutide: {
    sequenceText: "GLP-1(7-37) backbone with Aib8, Arg34, and a C18 di-acid on Lys26",
    sequenceNote: "A modified analog of human GLP-1, not a natural sequence: Aib at position 8 resists DPP-4, and the acylation on Lys26 binds albumin for a ~1-week half-life. Not cleanly representable as plain one-letter code.",
    sequenceSourceHref: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
    sequenceSourceLabel: "FDA label – Ozempic injection, 2026 (accessdata)",
    form: "Lipidated GLP-1 analog",
    residueCount: 31, formula: "C187H291N45O59", molarMass: "4114",
    pubchem: { label: "PubChem CID 56843331", href: "https://pubchem.ncbi.nlm.nih.gov/compound/56843331" },
    models: [{
      accession: "7KI0", source: { label: "PDB 7KI0", href: "https://www.rcsb.org/structure/7KI0" },
      paper: { label: "Zhang et al., 2021", href: "https://doi.org/10.1016/j.celrep.2021.109374" },
      receptor: "GLP-1R", method: "Cryo-EM", resolution: 2.50,
      chain: "P", start: 7, modeled: 30, numbering: "GLP-1 numbering",
      limitations: "The model lacks Gly37 and the C18 fatty diacid. This view shows the peptide and receptor, not the G protein or nanobody.",
      image: "/molecular-plates/7ki0.webp",
      coordinateSha256: "6f1e1d579d51da5eed31cf7f219522c0468306fc52fcf0653b71849e3186ccc9",
      imageSha256: "7a1619d53af15b5685d5b53d42e6336707207a96239ae8d728b09ba4daec4ce5",
    }],
  },
  tirzepatide: {
    sequenceText: "39-residue GIP-based backbone with Aib at positions 2 and 13, a C20 di-acid on Lys20, and a C-terminal amide",
    sequenceNote: "A synthetic dual agonist containing non-natural residues and acylation – not representable as plain one-letter code.",
    sequenceSourceHref: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
    sequenceSourceLabel: "FDA label – Mounjaro, 2026 (accessdata)",
    form: "Lipidated GIP-based analog",
    residueCount: 39, formula: "C225H348N48O68", molarMass: "4813",
    pubchem: { label: "PubChem CID 156588324", href: "https://pubchem.ncbi.nlm.nih.gov/compound/156588324" },
    models: [{
      accession: "7RGP", source: { label: "PDB 7RGP", href: "https://www.rcsb.org/structure/7RGP" },
      paper: { label: "Sun et al., 2022", href: "https://doi.org/10.1073/pnas.2116506119" },
      receptor: "GLP-1R", method: "Cryo-EM", resolution: 2.90,
      chain: "P", start: 1, modeled: 31, numbering: "Tirzepatide numbering",
      limitations: "The C-terminal residues and lipid attachment are not modeled here. This view omits the G protein and stabilizing antibodies.",
      image: "/molecular-plates/7rgp.webp",
      coordinateSha256: "b9326a169c6063062ed2bd799c724fd67cf36f0cb78d382ee0a57b12d63be4de",
      imageSha256: "b2efe9ae6070da067706ddadbfd072aa2f5ea9def32338b483d9a09fcf81094f",
    }, {
      accession: "7RBT", source: { label: "PDB 7RBT", href: "https://www.rcsb.org/structure/7RBT" },
      paper: { label: "Sun et al., 2022", href: "https://doi.org/10.1073/pnas.2116506119" },
      receptor: "GIPR", method: "Cryo-EM", resolution: 3.08,
      chain: "P", start: 1, modeled: 32, numbering: "Tirzepatide numbering",
      limitations: "The C-terminal residues and lipid attachment are not modeled here. This view omits the G protein and stabilizing antibodies.",
      image: "/molecular-plates/7rbt.webp",
      coordinateSha256: "b9b95914a6c9c3dfcc8027bda01c63792f9f5151da0777aa0fddd8df4cb499bd",
      imageSha256: "91e56905136113810d6487a67d6893b08f0e3dea3b6bc887b6546f89d32cd682",
    }],
  },
  bremelanotide: {
    sequenceText: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-OH",
    sequenceNote: "A cyclic lactam heptapeptide with N-acetylation, non-natural Nle, and a D-Phe. It differs from melanotan II only by a C-terminal free acid (vs amide).",
    sequenceSourceHref: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
    sequenceSourceLabel: "FDA label – Vyleesi (October 2026)",
    form: "Cyclic heptapeptide, free acid",
    residueCount: 7, formula: "C50H68N14O10", molarMass: "1025.2",
    pubchem: { label: "PubChem CID 9941379", href: "https://pubchem.ncbi.nlm.nih.gov/compound/9941379" },
  },
  "melanotan-ii": {
    sequenceText: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-NH₂",
    sequenceNote: "A cyclic lactam heptapeptide; identical to bremelanotide except for a C-terminal amide (vs free acid).",
    sequenceSourceHref: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
    sequenceSourceLabel: "Dorr et al., 1996 (Life Sci, Phase I)",
    form: "Cyclic heptapeptide, C-terminal amide",
    residueCount: 7, formula: "C50H69N15O9", molarMass: "1024.2",
    pubchem: { label: "PubChem CID 92432", href: "https://pubchem.ncbi.nlm.nih.gov/compound/92432" },
  },
  "ghk-cu": {
    sequenceText: "GHK",
    sequenceNote: "The active species is the 1:1 GHK–Cu²⁺ chelate, not the bare peptide.",
    sequenceSourceHref: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6073405/",
    sequenceSourceLabel: "Pickart & Margolina, 2018 (review, PMC)",
    form: "Prezatide copper, 1:1 complex",
    residueCount: 3, formula: "C14H23CuN6O4+", molarMass: "402.92",
    pubchem: { label: "PubChem CID 71587328", href: "https://pubchem.ncbi.nlm.nih.gov/compound/71587328" },
    caveat: "The formula and mass refer to the charged copper complex in this database record, not the bare GHK chain or every protonation state. The sequence view shows only GHK.",
  },
  "bpc-157": {
    sequenceText: "GEPPPGKPADDAGLV",
    sequenceNote: "A 15-residue synthetic peptide (note the three consecutive prolines). No UniProt entry exists for the isolated peptide, so the sequence is secondary-sourced – not letter-verified against a primary database.",
    form: "Linear pentadecapeptide",
    residueCount: 15, formula: "C62H98N16O22", molarMass: "1419.5",
    pubchem: { label: "PubChem CID 9941957", href: "https://pubchem.ncbi.nlm.nih.gov/compound/9941957" },
    caveat: "The PubChem record lists the same sequence. It is a database identity record, not independent primary experimental verification of the sequence or evidence of efficacy.",
  },
  "thymosin-beta-4": {
    sequenceText: "Ac-SDKPDMAEIEKFDKSKLKKTETQEKNPLPSKETIEQEKQAGES",
    sequenceNote: "43 residues, N-acetylated. The LKKTET motif (residues 17–22) is the actin-binding site that TB-500 copies.",
    sequenceSourceHref: "https://www.uniprot.org/uniprotkb/P62328/entry",
    sequenceSourceLabel: "UniProt – thymosin β4 (P62328)",
    form: "Mature N-acetylated thymosin β4",
    residueCount: 43, formula: "C212H350N56O78S", molarMass: "4963",
    pubchem: { label: "PubChem CID 16132341", href: "https://pubchem.ncbi.nlm.nih.gov/compound/16132341" },
    caveat: "The mass includes the acetyl group. This mature peptide is not the unacetylated chain or the seven-residue TB-500 fragment.",
  },
  "tb-500": {
    sequenceText: "Ac-LKKTETQ",
    sequenceNote: "The acetyl group caps the seven-residue sequence LKKTETQ. The parent protein contains 43 residues.",
    sequenceSourceHref: "https://pubmed.ncbi.nlm.nih.gov/38382158/",
    sequenceSourceLabel: "Rahaman et al., 2024 (TB-500 and metabolites)",
    form: "N-acetylated thymosin β4 fragment",
    residueCount: 7, formula: "C38H68N10O14", molarMass: "889.0",
    pubchem: { label: "PubChem CID 62707662", href: "https://pubchem.ncbi.nlm.nih.gov/compound/62707662" },
    caveat: "This record is for the acetylated seven-residue fragment, not full-length thymosin β4 or a salt.",
  },
};

/** Suppress curated properties when the catalog representation changes. */
export function molecularRecord(slug: string, sequence?: Sequence): MolecularRecord | null {
  if (!sequence || !Object.hasOwn(records, slug)) return null;
  const record = records[slug];
  return record && sequence.residues === record.sequenceText &&
    sequence.note === record.sequenceNote && sequence.source?.href === record.sequenceSourceHref &&
    sequence.source?.label === record.sequenceSourceLabel
    ? record : null;
}

/** Separate archival records, not efficacy claims or evidence tiers. */
export function molecularSources(record: MolecularRecord | null): Source[] {
  if (!record) return [];
  return [...new Map([record.pubchem, ...(record.models ?? []).flatMap(m => [m.source, m.paper])]
    .map(source => [source.href, source])).values()];
}
