import type { GlossaryRecord } from "../../../data/kinds";

export const bulkDrugSubstance: GlossaryRecord = {
  slug: "bulk-drug-substance",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Bulk drug substance",
  aka: ["active pharmaceutical ingredient"],
  definition: "The active ingredient of a drug, before it is made into a finished product.",
  body: [
    "US compounding law limits which ones a pharmacy may use.",
    "Being reviewed for that list is not approval, and approval of a finished drug does not cover every batch of its ingredient.",
  ],
  sources: [
    { label: "21 CFR 207.3 (bulk drug substance)", href: "https://www.govinfo.gov/link/cfr/21/207?sectionnum=3&year=mostrecent" },
    { label: "21 USC 353a (pharmacy compounding)", href: "https://www.govinfo.gov/link/uscode/21/353a" },
  ],
  compounds: [],
  related: ["503a", "503b"],
};
