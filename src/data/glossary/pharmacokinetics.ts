import type { GlossaryRecord } from "../../../data/kinds";

export const pharmacokinetics: GlossaryRecord = {
  slug: "pharmacokinetics",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Pharmacokinetics",
  aka: ["PK"],
  definition: "What the body does to a drug: absorption, distribution, metabolism and elimination.",
  body: [
    "A pharmacokinetic study measures drug levels over time. It can be done in a small group of healthy volunteers.",
    "Exposure is not benefit. A clean concentration curve shows that the drug arrived, not that it helped.",
  ],
  sources: [
    { label: "Grogan and Preuss, StatPearls (pharmacokinetics)", href: "https://pubmed.ncbi.nlm.nih.gov/32491676/" },
  ],
  compounds: [],
  related: ["half-life", "bioavailability"],
};
