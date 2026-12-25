import type { GlossaryRecord } from "../../../data/kinds";

export const ghrh: GlossaryRecord = {
  slug: "ghrh",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "GHRH",
  aka: ["growth hormone-releasing hormone"],
  definition: "A brain hormone that tells the pituitary to release growth hormone.",
  body: [
    "Tesamorelin, sermorelin and CJC-1295 are analogs of it.",
    "A rise in growth hormone shows that the signal worked. It does not show a change in health.",
  ],
  sources: [
    { label: "Mayo, 1992 (cloning of the GHRH receptor)", href: "https://pubmed.ncbi.nlm.nih.gov/1333056/" },
  ],
  compounds: ["tesamorelin", "cjc-1295", "ipamorelin", "sermorelin", "ghrp-2", "ghrp-6"],
  related: ["analog", "receptor"],
};
