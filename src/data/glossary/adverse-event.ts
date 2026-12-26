import type { GlossaryRecord } from "../../../data/kinds";

export const adverseEvent: GlossaryRecord = {
  slug: "adverse-event",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Adverse event",
  aka: [],
  definition: "Any unwanted medical event during use of a drug, whether or not the drug caused it.",
  body: [
    "Comparing rates with a placebo group helps show which events are linked to the drug.",
    "A small or short study can miss rare harms and slow ones.",
  ],
  sources: [
    { label: "21 CFR 312.32 (IND safety reporting)", href: "https://www.govinfo.gov/link/cfr/21/312?sectionnum=32&year=mostrecent" },
  ],
  compounds: ["retatrutide", "aod-9604", "ipamorelin", "bpc-157", "tb-500", "kpv", "mots-c", "semax", "thymosin-alpha-1", "bremelanotide", "liraglutide", "cagrilintide", "sermorelin", "ghrp-6", "afamelanotide", "thymosin-beta-4", "dihexa", "ss-31", "humanin"],
  related: ["placebo"],
};
