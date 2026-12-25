import type { GlossaryRecord } from "../../../data/kinds";

export const prohormone: GlossaryRecord = {
  slug: "prohormone",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Prohormone",
  aka: ["hormone precursor"],
  definition: "A larger precursor that the body cuts to release an active hormone.",
  body: [
    "Enzymes called proprotein convertases do much of the cutting.",
    "One precursor can yield several hormones. The melanocortins all come from one, proopiomelanocortin.",
  ],
  sources: [
    { label: "Seidah and Prat, 2012 (proprotein convertases)", href: "https://pubmed.ncbi.nlm.nih.gov/22679642/" },
  ],
  compounds: [],
  related: ["fragment"],
};
