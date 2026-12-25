import type { GlossaryRecord } from "../../../data/kinds";

export const cmax: GlossaryRecord = {
  slug: "cmax",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Cmax",
  aka: ["peak concentration", "maximum concentration"],
  definition: "The highest concentration a drug reaches in the blood after it is given.",
  body: [
    "Cmax depends on how fast a drug is absorbed as well as how much arrives. Two forms with equal total exposure can have different peaks.",
    "It is read from timed samples, so the true peak can fall between two of them.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (bioavailability)", href: "https://pubmed.ncbi.nlm.nih.gov/15601440/" },
  ],
  compounds: [],
  related: ["pharmacokinetics", "bioavailability"],
};
