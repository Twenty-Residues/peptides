import type { GlossaryRecord } from "../../../data/kinds";

export const primaryEndpoint: GlossaryRecord = {
  slug: "primary-endpoint",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Primary endpoint",
  aka: ["primary outcome"],
  definition: "The result a trial was mainly designed to test, named in its protocol.",
  body: [
    "The size of the trial is usually set for this one measure.",
    "If the trial missed it, a favorable result elsewhere is a lead, not a finding.",
  ],
  sources: [
    { label: "42 CFR 11.10 (trial registration definitions)", href: "https://www.govinfo.gov/link/cfr/42/11?sectionnum=10&year=mostrecent" },
  ],
  compounds: ["ghk-cu", "liraglutide", "ghrp-6", "thymosin-beta-4", "ss-31"],
  related: ["pivotal-trial"],
};
