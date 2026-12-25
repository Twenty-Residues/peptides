import type { GlossaryRecord } from "../../../data/kinds";

export const orphanDrug: GlossaryRecord = {
  slug: "orphan-drug",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Orphan drug",
  aka: ["orphan drug designation"],
  definition: "A drug intended for a rare disease or condition.",
  body: [
    "In US law that usually means one affecting fewer than 200,000 people in the country.",
    "Designation is separate from approval. It is an incentive to develop a drug, not a finding that it works.",
  ],
  sources: [
    { label: "21 CFR 316.3 (orphan drug definitions)", href: "https://www.govinfo.gov/link/cfr/21/316?sectionnum=3&year=mostrecent" },
    { label: "21 USC 360bb (rare diseases)", href: "https://www.govinfo.gov/link/uscode/21/360bb" },
  ],
  compounds: [],
  related: ["new-drug-application"],
};
