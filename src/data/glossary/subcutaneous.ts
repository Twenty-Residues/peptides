import type { GlossaryRecord } from "../../../data/kinds";

export const subcutaneous: GlossaryRecord = {
  slug: "subcutaneous",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Subcutaneous",
  aka: [],
  definition: "Into the layer of tissue beneath the skin.",
  body: [
    "A drug given this way passes into the blood gradually, so levels rise more slowly than after delivery into a vein.",
    "The word describes the route used in a study or on a label. It is not an instruction.",
  ],
  sources: [
    { label: "Richter et al., 2012 (subcutaneous absorption)", href: "https://pubmed.ncbi.nlm.nih.gov/22619041/" },
  ],
  compounds: ["mots-c", "ghrp-2", "hexarelin", "afamelanotide"],
  related: ["bioavailability"],
};
