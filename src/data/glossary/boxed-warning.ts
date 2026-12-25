import type { GlossaryRecord } from "../../../data/kinds";

export const boxedWarning: GlossaryRecord = {
  slug: "boxed-warning",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Boxed warning",
  aka: ["black box warning"],
  definition: "The most prominent warning on a US drug label, set inside a box.",
  body: [
    "FDA can require it for serious risks, above all those that may lead to death or serious injury.",
    "A product with no approved label has no boxed warning. That is missing review, not missing risk.",
  ],
  sources: [
    { label: "21 CFR 201.57 (prescription drug labeling)", href: "https://www.govinfo.gov/link/cfr/21/201?sectionnum=57&year=mostrecent" },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide", "cagrilintide"],
  related: [],
};
