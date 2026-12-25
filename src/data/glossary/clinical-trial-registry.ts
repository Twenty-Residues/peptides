import type { GlossaryRecord } from "../../../data/kinds";

export const clinicalTrialRegistry: GlossaryRecord = {
  slug: "clinical-trial-registry",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Clinical trial registry",
  aka: ["trial registry"],
  definition: "A public record of trials, meant to be entered before they start.",
  body: [
    "It states the planned outcomes, so you can compare them with what was published.",
    "A listing is not a result. It shows that a study was planned, not that it finished or worked.",
  ],
  sources: [
    { label: "Hopewell et al., 2025 (CONSORT explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/40228832/" },
  ],
  compounds: ["retatrutide", "ipamorelin", "bpc-157", "kpv", "mots-c", "cagrilintide", "thymosin-beta-4", "ss-31", "humanin"],
  related: ["primary-endpoint", "publication-bias"],
};
