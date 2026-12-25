import type { GlossaryRecord } from "../../../data/kinds";

export const hgfCMet: GlossaryRecord = {
  slug: "hgf-c-met",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "HGF and c-Met",
  aka: ["hepatocyte growth factor", "c-Met"],
  definition: "A growth factor, HGF, and its receptor, c-Met, which guide cell growth, movement and tissue repair.",
  body: [
    "The same pathway is involved in the spread of cancer.",
    "Dihexa was proposed to act through it. The 2014 paper that reported the mechanism has been retracted.",
  ],
  sources: [
    { label: "Trusolino et al., 2010 (MET signaling)", href: "https://pubmed.ncbi.nlm.nih.gov/21102609/" },
    { label: "Journal retraction, 2025 (Benoist et al., 2014)", href: "https://pubmed.ncbi.nlm.nih.gov/40312093/" },
  ],
  compounds: ["dihexa"],
  related: ["receptor"],
};
