import type { GlossaryRecord } from "../../../data/kinds";

export const lipidation: GlossaryRecord = {
  slug: "lipidation",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Lipidation",
  aka: [],
  definition: "Attaching a fatty group to a peptide or protein.",
  body: [
    "The fatty chain can bind albumin in the blood, which slows removal.",
    "Semaglutide, tirzepatide and liraglutide all use it. Their half-lives still differ.",
  ],
  sources: [
    { label: "Menacho-Melgar et al., 2019 (lipidation review)", href: "https://pubmed.ncbi.nlm.nih.gov/30579981/" },
  ],
  compounds: [],
  related: ["half-life"],
};
