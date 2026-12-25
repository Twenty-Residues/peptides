import type { GlossaryRecord } from "../../../data/kinds";

export const firstPassMetabolism: GlossaryRecord = {
  slug: "first-pass-metabolism",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "First-pass metabolism",
  aka: ["first-pass effect", "first-pass elimination"],
  definition: "The breakdown of a drug between the place it is given and the general circulation.",
  body: [
    "For a swallowed drug, the liver is usually the main site. The gut wall, blood and lungs can also contribute.",
    "It is one reason an oral result and an injected result cannot be swapped.",
  ],
  sources: [
    { label: "Pond and Tozer, 1984 (first-pass elimination)", href: "https://pubmed.ncbi.nlm.nih.gov/6362950/" },
  ],
  compounds: [],
  related: ["bioavailability"],
};
