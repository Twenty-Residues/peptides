import type { GlossaryRecord } from "../../../data/kinds";

export const retraction: GlossaryRecord = {
  slug: "retraction",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Retraction",
  aka: [],
  definition: "A journal’s withdrawal of a paper it published.",
  body: [
    "It can follow an honest error or misconduct. The notice does not always make the reason clear.",
    "A retracted paper no longer supports a claim here. We keep the notice visible.",
  ],
  sources: [
    { label: "Fang et al., 2012 (retracted publications)", href: "https://pubmed.ncbi.nlm.nih.gov/23027971/" },
  ],
  compounds: ["bremelanotide", "dihexa"],
  related: [],
};
