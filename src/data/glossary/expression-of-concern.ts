import type { GlossaryRecord } from "../../../data/kinds";

export const expressionOfConcern: GlossaryRecord = {
  slug: "expression-of-concern",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Expression of concern",
  aka: ["notice of concern"],
  definition: "A journal’s warning that a paper may have a serious problem.",
  body: [
    "It is not a retraction or a correction. An inquiry may still be open.",
    "The paper may later be retracted, corrected or left as it is.",
  ],
  sources: [
    { label: "Vaught et al., 2017 (expressions of concern)", href: "https://pubmed.ncbi.nlm.nih.gov/28758029/" },
  ],
  compounds: ["bremelanotide", "dihexa"],
  related: ["retraction"],
};
