import type { GlossaryRecord } from "../../../data/kinds";

export const collagen: GlossaryRecord = {
  slug: "collagen",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Collagen",
  aka: [],
  definition: "The main structural protein of skin, tendon, bone and other connective tissue.",
  body: [
    "It is the most abundant protein in animals. Three chains wind together to form it.",
    "More collagen from cultured cells is a laboratory measure. Whether skin or tendon works better needs its own test.",
  ],
  sources: [
    { label: "Shoulders and Raines, 2009 (collagen structure)", href: "https://pubmed.ncbi.nlm.nih.gov/19344236/" },
  ],
  compounds: ["ghk-cu"],
  related: ["protein"],
};
