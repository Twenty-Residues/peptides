import type { GlossaryRecord } from "../../../data/kinds";

export const halfLife: GlossaryRecord = {
  slug: "half-life",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Half-life",
  aka: ["terminal half-life", "elimination half-life"],
  definition: "The time it takes for the concentration of a drug in the blood to fall by half.",
  body: [
    "The terminal half-life applies after the drug has spread through the body. It is not the time needed to clear half of what was given.",
    "A long half-life shows that a molecule persists. It does not show that an effect lasts as long, or that there is one.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (terminal half-life)", href: "https://pubmed.ncbi.nlm.nih.gov/15601438/" },
  ],
  compounds: ["semaglutide", "tirzepatide", "cjc-1295", "ipamorelin", "liraglutide"],
  related: [],
};
