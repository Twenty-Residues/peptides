import type { GlossaryRecord } from "../../../data/kinds";

export const amylin: GlossaryRecord = {
  slug: "amylin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Amylin",
  aka: [],
  definition: "A 37-amino-acid hormone made by the same pancreatic cells that make insulin.",
  body: [
    "It helps regulate glucose and energy balance.",
    "Cagrilintide is a synthetic analog of it. What the hormone does is not evidence for the drug.",
  ],
  sources: [
    { label: "Hay et al., 2015 (amylin review)", href: "https://pubmed.ncbi.nlm.nih.gov/26071095/" },
  ],
  compounds: ["cagrilintide"],
  related: ["analog"],
};
