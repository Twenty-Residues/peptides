import type { GlossaryRecord } from "../../../data/kinds";

export const absoluteRisk: GlossaryRecord = {
  slug: "absolute-risk",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Absolute risk",
  aka: [],
  definition: "The chance of an event in a group over a stated time.",
  body: [
    "The difference between two absolute risks shows how many people were affected.",
    "Studies of a treatment more often lead with the relative figure, which tends to look larger.",
  ],
  sources: [
    { label: "Noordzij et al., 2017 (relative and absolute risk)", href: "https://pubmed.ncbi.nlm.nih.gov/28339913/" },
  ],
  compounds: [],
  related: ["relative-risk"],
};
