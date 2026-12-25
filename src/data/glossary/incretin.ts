import type { GlossaryRecord } from "../../../data/kinds";

export const incretin: GlossaryRecord = {
  slug: "incretin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Incretin",
  aka: ["incretin hormone"],
  definition: "A gut hormone that raises insulin release after a meal.",
  body: [
    "GLP-1 and GIP are the two main ones in people.",
    "The word names a role. Some drugs described as incretins also act at receptors outside it, such as the glucagon receptor.",
  ],
  sources: [
    { label: "Baggio and Drucker, 2007 (biology of incretins)", href: "https://pubmed.ncbi.nlm.nih.gov/17498508/" },
  ],
  compounds: [],
  related: ["glp-1", "gip", "glucagon-receptor"],
};
