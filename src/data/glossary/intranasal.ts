import type { GlossaryRecord } from "../../../data/kinds";

export const intranasal: GlossaryRecord = {
  slug: "intranasal",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Intranasal",
  aka: [],
  definition: "Into the nose, usually as a spray or drops.",
  body: [
    "Peptides and other large molecules cross the nasal lining poorly unless the formulation helps them.",
    "Some researchers use this route in the hope of reaching the brain. Whether a peptide gets there has to be measured.",
  ],
  sources: [
    { label: "Illum, 2012 (nasal drug delivery)", href: "https://pubmed.ncbi.nlm.nih.gov/22300620/" },
  ],
  compounds: ["bremelanotide", "ghrp-2", "hexarelin"],
  related: ["bioavailability"],
};
