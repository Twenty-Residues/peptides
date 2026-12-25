import type { GlossaryRecord } from "../../../data/kinds";

export const mc4r: GlossaryRecord = {
  slug: "mc4r",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "MC4R",
  aka: ["melanocortin-4 receptor"],
  definition: "A melanocortin receptor in the brain involved in appetite and energy balance.",
  body: [
    "Bremelanotide and melanotan II both activate it, along with other melanocortin receptors.",
    "A drug that reaches several receptors does not show what this one does alone.",
  ],
  sources: [
    { label: "Cone, 2006 (melanocortin system physiology)", href: "https://pubmed.ncbi.nlm.nih.gov/17077189/" },
  ],
  compounds: ["bremelanotide", "melanotan-ii"],
  related: ["melanocortin", "mc1r"],
};
