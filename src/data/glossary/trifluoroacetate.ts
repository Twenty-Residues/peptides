import type { GlossaryRecord } from "../../../data/kinds";

export const trifluoroacetate: GlossaryRecord = {
  slug: "trifluoroacetate",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Trifluoroacetate",
  aka: ["TFA", "TFA salt"],
  definition: "A partner ion left in many synthetic peptides by the acid used to purify them.",
  body: [
    "It can be exchanged for another ion, such as acetate. A purity figure alone may not mention it.",
    "In one laboratory study, low concentrations slowed the growth of bone and cartilage cells. That is a reason to report it, not evidence of harm in people.",
  ],
  sources: [
    { label: "Roux et al., 2008 (exchanging trifluoroacetate)", href: "https://pubmed.ncbi.nlm.nih.gov/18035848/" },
    { label: "Cornish et al., 1999 (trifluoroacetate in cell culture)", href: "https://pubmed.ncbi.nlm.nih.gov/10567002/" },
  ],
  compounds: [],
  related: ["acetate-salt"],
};
