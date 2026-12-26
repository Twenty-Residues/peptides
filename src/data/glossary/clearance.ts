import type { GlossaryRecord } from "../../../data/kinds";

export const clearance: GlossaryRecord = {
  slug: "clearance",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Clearance",
  aka: ["plasma clearance"],
  definition: "The volume of plasma cleared of a drug in a given time.",
  body: [
    "For many drugs, the liver and kidneys do most of the work.",
    "Clearance and volume of distribution together set the half-life, so two drugs can share a half-life for different reasons.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (plasma clearance)", href: "https://pubmed.ncbi.nlm.nih.gov/15601437/" },
  ],
  compounds: ["cjc-1295", "ll-37"],
  related: ["half-life", "pharmacokinetics"],
};
