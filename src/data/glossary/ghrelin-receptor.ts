import type { GlossaryRecord } from "../../../data/kinds";

export const ghrelinReceptor: GlossaryRecord = {
  slug: "ghrelin-receptor",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Ghrelin receptor",
  aka: ["GHS-R1a", "growth hormone secretagogue receptor"],
  definition: "The receptor for the stomach hormone ghrelin, found in the pituitary and hypothalamus.",
  body: [
    "Activating it releases growth hormone by a route separate from GHRH.",
    "Ipamorelin, GHRP-2, GHRP-6 and hexarelin act here.",
  ],
  sources: [
    { label: "Howard et al., 1996 (the ghrelin receptor)", href: "https://pubmed.ncbi.nlm.nih.gov/8688086/" },
    { label: "Kojima et al., 1999 (discovery of ghrelin)", href: "https://pubmed.ncbi.nlm.nih.gov/10604470/" },
  ],
  compounds: ["ipamorelin", "ghrp-2", "ghrp-6", "hexarelin"],
  related: ["ghrh", "receptor"],
};
