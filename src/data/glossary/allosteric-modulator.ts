import type { GlossaryRecord } from "../../../data/kinds";

export const allostericModulator: GlossaryRecord = {
  slug: "allosteric-modulator",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Allosteric modulator",
  aka: [],
  definition: "A molecule that binds a receptor away from the main site and changes how it responds to its usual partner.",
  body: [
    "A positive modulator strengthens the response. A negative one weakens it.",
    "The effect can vary with the tissue and with the partner present, so one assay does not settle it.",
  ],
  sources: [
    { label: "Christopoulos et al., 2014 (IUPHAR, allosteric ligands)", href: "https://pubmed.ncbi.nlm.nih.gov/25026896/" },
  ],
  compounds: [],
  related: ["agonist", "antagonist"],
};
