import type { GlossaryRecord } from "../../../data/kinds";

export const phase1: GlossaryRecord = {
  slug: "phase-1",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Phase 1",
  aka: ["phase I"],
  definition: "The first studies of a drug in people, focused on side effects and how the body handles it.",
  body: [
    "US rules put the usual size at 20 to 80 people, who may be patients or healthy volunteers.",
    "A phase 1 study is not designed to show that a drug works.",
  ],
  sources: [
    { label: "21 CFR 312.21 (phases of an investigation)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=21&year=mostrecent" },
  ],
  compounds: ["tb-500", "mots-c", "ghrp-6"],
  related: ["pharmacokinetics"],
};
