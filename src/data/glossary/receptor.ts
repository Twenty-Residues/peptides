import type { GlossaryRecord } from "../../../data/kinds";

export const receptor: GlossaryRecord = {
  slug: "receptor",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Receptor",
  aka: [],
  definition: "A protein that recognizes a specific signal, such as a hormone, and passes the message into the cell.",
  body: [
    "Many peptides on this site act at receptors on the cell surface. Only cells that carry the receptor can respond.",
    "Knowing the receptor explains a mechanism. It does not show a benefit in people.",
  ],
  sources: [
    { label: "Rang, 2006 (the receptor concept)", href: "https://pubmed.ncbi.nlm.nih.gov/16402126/" },
  ],
  compounds: ["semaglutide", "tirzepatide", "retatrutide", "ipamorelin", "kpv", "mots-c", "selank", "semax", "bremelanotide", "melanotan-ii", "liraglutide", "cagrilintide", "ghrp-2", "ghrp-6", "hexarelin", "afamelanotide", "dihexa", "dsip", "kisspeptin"],
  related: ["agonist"],
};
