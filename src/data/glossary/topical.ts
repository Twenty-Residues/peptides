import type { GlossaryRecord } from "../../../data/kinds";

export const topical: GlossaryRecord = {
  slug: "topical",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Topical",
  aka: [],
  definition: "Applied to the skin or another body surface.",
  body: [
    "The outer layer of skin keeps most large molecules out. An effect in cultured skin cells does not show that a cream delivers the peptide to living ones.",
    "A topical trial usually tests a finished product. The result belongs to that formulation.",
  ],
  sources: [
    { label: "Bos and Meinardi, 2000 (skin penetration)", href: "https://pubmed.ncbi.nlm.nih.gov/10839713/" },
  ],
  compounds: ["ghk-cu", "ll-37"],
  related: ["bioavailability"],
};
