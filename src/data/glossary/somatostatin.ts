import type { GlossaryRecord } from "../../../data/kinds";

export const somatostatin: GlossaryRecord = {
  slug: "somatostatin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Somatostatin",
  aka: ["somatotropin release-inhibiting factor"],
  definition: "A hormone that holds back the release of growth hormone and several other hormones.",
  body: [
    "It acts at five receptors, two of which are established drug targets.",
    "Drugs that copy it are used to lower growth hormone. The growth hormone peptides on this site aim the other way.",
  ],
  sources: [
    { label: "Günther et al., 2018 (IUPHAR, somatostatin receptors)", href: "https://pubmed.ncbi.nlm.nih.gov/30232095/" },
  ],
  compounds: [],
  related: ["growth-hormone", "ghrh"],
};
