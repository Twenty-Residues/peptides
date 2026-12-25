import type { GlossaryRecord } from "../../../data/kinds";

export const albuminBinding: GlossaryRecord = {
  slug: "albumin-binding",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Albumin binding",
  aka: [],
  definition: "Attachment of a drug to albumin, the most abundant protein in blood plasma.",
  body: [
    "Albumin is too large for the kidneys to filter easily, and cells recycle it. A peptide attached to it stays in the blood longer.",
    "Semaglutide and liraglutide attach through a fatty chain. CJC-1295 with DAC uses a different chemical link.",
  ],
  sources: [
    { label: "Sleep et al., 2013 (albumin and half-life)", href: "https://pubmed.ncbi.nlm.nih.gov/23639804/" },
  ],
  compounds: ["semaglutide", "cjc-1295", "liraglutide"],
  related: ["lipidation", "half-life"],
};
