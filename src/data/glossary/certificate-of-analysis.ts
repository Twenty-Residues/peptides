import type { GlossaryRecord } from "../../../data/kinds";

export const certificateOfAnalysis: GlossaryRecord = {
  slug: "certificate-of-analysis",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Certificate of analysis",
  aka: ["COA"],
  definition: "A document reporting test results for one batch of a product.",
  body: [
    "It is only as good as the laboratory, the methods and the link to the batch in hand.",
    "US drug makers that rely on a supplier’s report must still run an identity test and check that the supplier’s results are reliable.",
  ],
  sources: [
    { label: "21 CFR 211.84 (testing of components)", href: "https://www.govinfo.gov/link/cfr/21/211?sectionnum=84&year=mostrecent" },
  ],
  compounds: [],
  related: ["molecular-weight", "trifluoroacetate"],
};
