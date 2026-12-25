import type { GlossaryRecord } from "../../../data/kinds";

export const agonist: GlossaryRecord = {
  slug: "agonist",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Agonist",
  aka: ["receptor agonist"],
  definition: "A molecule that binds a receptor and activates it.",
  body: [
    "The word describes what happens at the receptor. It does not say the effect helps anyone. That takes a trial.",
    "Binding is not enough. A molecule that sits on a receptor without activating it, and keeps others off, is an antagonist.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: ["tirzepatide", "retatrutide", "ipamorelin", "mots-c", "melanotan-ii", "liraglutide"],
  related: [],
};
