import type { GlossaryRecord } from "../../../data/kinds";

export const growthHormone: GlossaryRecord = {
  slug: "growth-hormone",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Growth hormone",
  aka: ["somatotropin"],
  definition: "A pituitary hormone that drives growth and shifts how the body uses fat, sugar and protein.",
  body: [
    "It is released in pulses, so a single blood sample says little. Some of its effects run through IGF-1.",
    "A peptide that raises growth hormone is not growth hormone. Trials of one are not trials of the other.",
  ],
  sources: [
    { label: "Møller and Jørgensen, 2009 (growth hormone in humans)", href: "https://pubmed.ncbi.nlm.nih.gov/19240267/" },
    { label: "Howard et al., 1996 (the ghrelin receptor)", href: "https://pubmed.ncbi.nlm.nih.gov/8688086/" },
  ],
  compounds: ["aod-9604", "tesamorelin", "cjc-1295", "ipamorelin", "sermorelin", "ghrp-2", "ghrp-6", "hexarelin", "dsip"],
  related: ["ghrh", "ghrelin-receptor"],
};
