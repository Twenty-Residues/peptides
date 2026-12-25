import type { GlossaryRecord } from "../../../data/kinds";

export const secretagogue: GlossaryRecord = {
  slug: "secretagogue",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Secretagogue",
  aka: ["growth hormone secretagogue"],
  definition: "A substance that causes a cell or gland to release something it makes, such as a hormone.",
  body: [
    "Ipamorelin, GHRP-2 and GHRP-6 are growth hormone secretagogues. They act on the ghrelin receptor.",
    "More hormone in the blood shows that the signal worked. It does not show a change in health.",
  ],
  sources: [
    { label: "Howard et al., 1996 (the ghrelin receptor)", href: "https://pubmed.ncbi.nlm.nih.gov/8688086/" },
  ],
  compounds: ["sermorelin", "hexarelin"],
  related: ["growth-hormone", "ghrelin-receptor", "ghrh"],
};
