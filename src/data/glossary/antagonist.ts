import type { GlossaryRecord } from "../../../data/kinds";

export const antagonist: GlossaryRecord = {
  slug: "antagonist",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Antagonist",
  aka: ["receptor antagonist"],
  definition: "A molecule that binds a receptor without activating it, and blocks the agonist that would.",
  body: [
    "An antagonist adds no signal of its own. What you see is the missing effect of whatever it displaced.",
    "Some compete for the same site, so enough agonist can overcome them. Others bind in ways that more agonist cannot reverse.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: [],
  related: ["agonist"],
};
