import type { GlossaryRecord } from "../../../data/kinds";

export const volumeOfDistribution: GlossaryRecord = {
  slug: "volume-of-distribution",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Volume of distribution",
  aka: [],
  definition: "The volume a drug would need to fill to match the concentration measured in the blood.",
  body: [
    "It is a calculated figure, not a real space in the body. A large value means much of the drug has left the blood for tissue.",
    "It does not say which tissue, or whether the drug does anything there.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (volumes of distribution)", href: "https://pubmed.ncbi.nlm.nih.gov/15601439/" },
  ],
  compounds: [],
  related: ["clearance", "half-life"],
};
