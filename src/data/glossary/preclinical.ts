import type { GlossaryRecord } from "../../../data/kinds";

export const preclinical: GlossaryRecord = {
  slug: "preclinical",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Preclinical",
  aka: [],
  definition: "Research in cells, tissue or animals rather than in people.",
  body: [
    "It can show that an idea is worth testing.",
    "On this site, animal and cell work is Tier 3.",
  ],
  sources: [
    { label: "21 CFR 312.23 (content of an IND)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=23&year=mostrecent" },
  ],
  compounds: ["bpc-157"],
  related: [],
};
