import type { GlossaryRecord } from "../../../data/kinds";

export const intravenous: GlossaryRecord = {
  slug: "intravenous",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Intravenous",
  aka: [],
  definition: "Directly into a vein.",
  body: [
    "The whole amount enters the bloodstream, which makes this route the reference for bioavailability.",
    "A result from an infusion does not carry over to another route without a study that compares them.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (bioavailability)", href: "https://pubmed.ncbi.nlm.nih.gov/15601440/" },
  ],
  compounds: ["ghrp-6", "ll-37", "ss-31", "kisspeptin"],
  related: ["bioavailability", "subcutaneous"],
};
