import type { GlossaryRecord } from "../../../data/kinds";

export const amidation: GlossaryRecord = {
  slug: "amidation",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Amidation",
  aka: ["C-terminal amidation"],
  definition: "Replacing the acid group at the C-terminus of a peptide with an amide.",
  body: [
    "Most amidated peptide hormones need the amide for full activity.",
    "A written sequence marks it as -NH2. Leaving that out names a different molecule.",
  ],
  sources: [
    { label: "Merkler, 1994 (C-terminal amidated peptides)", href: "https://pubmed.ncbi.nlm.nih.gov/7764886/" },
  ],
  compounds: [],
  related: ["c-terminus"],
};
