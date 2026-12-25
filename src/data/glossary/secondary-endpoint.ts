import type { GlossaryRecord } from "../../../data/kinds";

export const secondaryEndpoint: GlossaryRecord = {
  slug: "secondary-endpoint",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Secondary endpoint",
  aka: ["secondary outcome"],
  definition: "A result a trial planned to measure, but ranked below the primary one.",
  body: [
    "More comparisons mean more chances of a false positive.",
    "Check that it was planned, and whether the analysis allowed for the number of tests.",
  ],
  sources: [
    { label: "42 CFR 11.10 (trial registration definitions)", href: "https://www.govinfo.gov/link/cfr/42/11?sectionnum=10&year=mostrecent" },
  ],
  compounds: ["bremelanotide", "dihexa"],
  related: ["primary-endpoint"],
};
