import type { GlossaryRecord } from "../../../data/kinds";

export const steadyState: GlossaryRecord = {
  slug: "steady-state",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Steady state",
  aka: ["steady-state concentration"],
  definition: "The point in repeated use when the amount of drug entering the body matches the amount leaving.",
  body: [
    "Levels still rise and fall between administrations, but the pattern repeats. It takes about four to five half-lives to get close.",
    "A study of a single administration stops short of it.",
  ],
  sources: [
    { label: "Wadhwa and Cascella, StatPearls (steady state)", href: "https://pubmed.ncbi.nlm.nih.gov/31985925/" },
  ],
  compounds: ["cagrilintide"],
  related: ["half-life", "clearance"],
};
