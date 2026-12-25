import type { GlossaryRecord } from "../../../data/kinds";

export const telomerase: GlossaryRecord = {
  slug: "telomerase",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Telomerase",
  aka: [],
  definition: "An enzyme that adds DNA to telomeres, the caps at the ends of chromosomes.",
  body: [
    "Most adult body cells have little of it. Most cancers switch it back on.",
    "Longer telomeres in cultured cells are not evidence of a longer life.",
  ],
  sources: [
    { label: "Kim et al., 1994 (telomerase in normal and cancer tissue)", href: "https://pubmed.ncbi.nlm.nih.gov/7605428/" },
    { label: "Blackburn et al., 2006 (telomeres and telomerase)", href: "https://pubmed.ncbi.nlm.nih.gov/17024208/" },
  ],
  compounds: ["epithalon"],
  related: [],
};
