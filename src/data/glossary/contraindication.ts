import type { GlossaryRecord } from "../../../data/kinds";

export const contraindication: GlossaryRecord = {
  slug: "contraindication",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Contraindication",
  aka: [],
  definition: "A situation in which a drug should not be used because the risk clearly outweighs any possible benefit.",
  body: [
    "On a US label, the list covers known hazards. It applies to that product.",
    "An unapproved peptide has no such list. The blank means nobody has settled it.",
  ],
  sources: [
    { label: "21 CFR 201.57 (prescription drug labeling)", href: "https://www.govinfo.gov/link/cfr/21/201?sectionnum=57&year=mostrecent" },
  ],
  compounds: ["semaglutide", "tirzepatide", "tesamorelin", "semax", "bremelanotide", "liraglutide", "afamelanotide", "ss-31"],
  related: ["boxed-warning"],
};
