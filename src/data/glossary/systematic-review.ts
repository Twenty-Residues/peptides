import type { GlossaryRecord } from "../../../data/kinds";

export const systematicReview: GlossaryRecord = {
  slug: "systematic-review",
  status: "draft",
  term: "Systematic review",
  aka: [],
  definition: "A review that looks for every study on a question, using a method set out in advance.",
  body: [
    "The method is what separates it from an expert’s own selection.",
    "It cannot be stronger than the studies it finds.",
  ],
  sources: [
    { label: "Page et al., 2021 (PRISMA 2020)", href: "https://pubmed.ncbi.nlm.nih.gov/33782057/" },
  ],
  compounds: ["bpc-157"],
  related: [],
};
