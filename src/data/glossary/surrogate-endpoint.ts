import type { GlossaryRecord } from "../../../data/kinds";

export const surrogateEndpoint: GlossaryRecord = {
  slug: "surrogate-endpoint",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Surrogate endpoint",
  aka: ["surrogate outcome"],
  definition: "A stand-in measure, such as a lab value, used in place of how people feel, function or survive.",
  body: [
    "It is useful only if changing it reliably changes the outcome it stands for.",
    "Hormone levels and blood markers are common ones in peptide studies.",
  ],
  sources: [
    { label: "Fleming and Powers, 2012 (surrogate endpoints)", href: "https://pubmed.ncbi.nlm.nih.gov/22711298/" },
  ],
  compounds: [],
  related: ["primary-endpoint"],
};
