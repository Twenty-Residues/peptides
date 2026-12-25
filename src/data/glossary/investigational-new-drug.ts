import type { GlossaryRecord } from "../../../data/kinds";

export const investigationalNewDrug: GlossaryRecord = {
  slug: "investigational-new-drug",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Investigational new drug",
  aka: ["IND", "investigational new drug application"],
  definition: "In US rules, the application a sponsor files before testing an unapproved drug in people.",
  body: [
    "It lets a trial proceed. It is not an approval, and not a finding that the drug works.",
    "On a monograph, investigational means a drug is still under study.",
  ],
  sources: [
    { label: "21 CFR 312.20 (requirement for an IND)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=20&year=mostrecent" },
  ],
  compounds: [],
  related: ["phase-1"],
};
