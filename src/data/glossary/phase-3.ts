import type { GlossaryRecord } from "../../../data/kinds";

export const phase3: GlossaryRecord = {
  slug: "phase-3",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Phase 3",
  aka: ["phase III"],
  definition: "Larger trials that gather the evidence needed to weigh a drug’s benefits against its risks.",
  body: [
    "US rules describe them as usually several hundred to several thousand people.",
    "The phase is a stage, not a grade. A phase 3 trial can fail.",
  ],
  sources: [
    { label: "21 CFR 312.21 (phases of an investigation)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=21&year=mostrecent" },
  ],
  compounds: ["retatrutide", "tesamorelin", "thymosin-alpha-1", "bremelanotide", "cagrilintide", "ghrp-6", "thymosin-beta-4", "ss-31"],
  related: ["phase-2", "phase-1"],
};
