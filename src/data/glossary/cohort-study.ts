import type { GlossaryRecord } from "../../../data/kinds";

export const cohortStudy: GlossaryRecord = {
  slug: "cohort-study",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Cohort study",
  aka: [],
  definition: "A study that follows a group of people over time and records what happens to them.",
  body: [
    "Nobody is assigned a treatment, so people who used it may differ from those who did not.",
    "It can show an association. It rarely settles a cause.",
  ],
  sources: [
    { label: "von Elm et al., 2007 (STROBE statement)", href: "https://pubmed.ncbi.nlm.nih.gov/18049194/" },
  ],
  compounds: [],
  related: ["randomized-controlled-trial"],
};
