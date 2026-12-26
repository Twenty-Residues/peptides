import type { GlossaryRecord } from "../../../data/kinds";

export const phase2: GlossaryRecord = {
  slug: "phase-2",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Phase 2",
  aka: ["phase II"],
  definition: "Controlled studies that look for an effect in patients and track short-term side effects.",
  body: [
    "US rules describe them as usually no more than several hundred people.",
    "A phase 2 signal is a reason to run a larger trial. It does not replace one.",
  ],
  sources: [
    { label: "21 CFR 312.21 (phases of an investigation)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=21&year=mostrecent" },
  ],
  compounds: ["tirzepatide", "retatrutide", "ipamorelin", "bpc-157", "melanotan-ii", "cagrilintide", "thymosin-beta-4", "dihexa", "ss-31", "kisspeptin"],
  related: ["phase-1"],
};
