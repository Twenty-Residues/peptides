import type { GlossaryRecord } from "../../../data/kinds";

export const caseSeries: GlossaryRecord = {
  slug: "case-series",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Case series",
  aka: [],
  definition: "A description of several patients, with no comparison group.",
  body: [
    "It can raise a question or flag a rare harm.",
    "It cannot show what would have happened without the treatment.",
  ],
  sources: [
    { label: "Murad et al., 2018 (case series methods)", href: "https://pubmed.ncbi.nlm.nih.gov/29420178/" },
  ],
  compounds: [],
  related: ["cohort-study"],
};
