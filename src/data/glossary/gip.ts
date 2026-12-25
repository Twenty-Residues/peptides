import type { GlossaryRecord } from "../../../data/kinds";

export const gip: GlossaryRecord = {
  slug: "gip",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "GIP",
  aka: ["glucose-dependent insulinotropic polypeptide"],
  definition: "A gut hormone released after eating that raises insulin release when glucose is high.",
  body: [
    "Tirzepatide and retatrutide activate its receptor along with others.",
    "A drug that acts at two receptors does not show how much each one contributed.",
  ],
  sources: [
    { label: "Baggio and Drucker, 2007 (biology of incretins)", href: "https://pubmed.ncbi.nlm.nih.gov/17498508/" },
  ],
  compounds: ["tirzepatide", "retatrutide"],
  related: ["glp-1"],
};
