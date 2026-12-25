import type { GlossaryRecord } from "../../../data/kinds";

export const nfKb: GlossaryRecord = {
  slug: "nf-kb",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "NF-κB",
  aka: ["nuclear factor kappa B"],
  definition: "A protein complex that switches on genes involved in inflammation and immune defense.",
  body: [
    "KPV reduced its activation in cultured cells.",
    "It also has a normal role in immunity and cell survival, so less activity is not simply better.",
  ],
  sources: [
    { label: "Liu et al., 2017 (NF-κB in inflammation)", href: "https://pubmed.ncbi.nlm.nih.gov/29158945/" },
    { label: "Dalmasso et al., 2008 (KPV in cells and mice)", href: "https://pubmed.ncbi.nlm.nih.gov/18061177/" },
  ],
  compounds: ["kpv"],
  related: ["protein"],
};
