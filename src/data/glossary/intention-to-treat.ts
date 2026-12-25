import type { GlossaryRecord } from "../../../data/kinds";

export const intentionToTreat: GlossaryRecord = {
  slug: "intention-to-treat",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Intention-to-treat",
  aka: ["ITT"],
  definition: "Analyzing every participant in the group they were assigned to, whatever happened afterward.",
  body: [
    "It keeps the balance that randomization created.",
    "An analysis limited to people who finished can look better, because those who quit are gone.",
  ],
  sources: [
    { label: "Gupta, 2011 (intention-to-treat)", href: "https://pubmed.ncbi.nlm.nih.gov/21897887/" },
  ],
  compounds: [],
  related: ["randomized-controlled-trial"],
};
