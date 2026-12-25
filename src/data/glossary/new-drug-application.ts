import type { GlossaryRecord } from "../../../data/kinds";

export const newDrugApplication: GlossaryRecord = {
  slug: "new-drug-application",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "New drug application",
  aka: ["NDA"],
  definition: "The US application that asks FDA to approve a drug for marketing.",
  body: [
    "It carries the trial results, manufacturing details and proposed label.",
    "Approval covers one product and its labeled uses. It does not extend to other products with the same ingredient.",
  ],
  sources: [
    { label: "21 CFR 314.50 (content of an NDA)", href: "https://www.govinfo.gov/link/cfr/21/314?sectionnum=50&year=mostrecent" },
  ],
  compounds: [],
  related: ["investigational-new-drug", "phase-3"],
};
