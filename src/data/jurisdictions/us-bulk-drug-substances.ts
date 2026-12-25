import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  cfr207: {
    label: "21 CFR 207.3 (bulk drug substance)",
    href: "https://www.govinfo.gov/link/cfr/21/207?sectionnum=3&year=mostrecent",
  },
  p503a: {
    label: "FDA – Bulk substances under section 503A",
    href: "https://www.fda.gov/drugs/human-drug-compounding/bulk-drug-substances-used-compounding-under-section-503a-fdc-act",
  },
  risk: {
    label: "FDA – Compounding safety risks for bulk drug substances",
    href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
  },
  pcac: {
    label: "FDA – Pharmacy Compounding Advisory Committee, July 2026",
    href: "https://www.fda.gov/advisory-committees/advisory-committee-calendar/july-23-24-2026-meeting-pharmacy-compounding-advisory-committee-07232026",
  },
  rule: {
    label: "FDA proposed rule, December 15, 2026 (503A bulks list)",
    href: "https://www.govinfo.gov/content/pkg/FR-2026-12-15/html/2026-25439.htm",
  },
};

export const usBulkDrugSubstances: JurisdictionRecord = {
  slug: "us-bulk-drug-substances",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "US",
  title: "Bulk drug substances",
  authority: "FDA",
  summary: "A bulk drug substance is an active ingredient, not a finished medicine. FDA’s categories sort nominations. They do not approve anything.",
  facts: [
    {
      text: "In the compounding rules, a bulk drug substance means an active pharmaceutical ingredient.",
      source: sources.cfr207,
    },
    {
      text: "Under an interim policy, FDA sorted nominated substances into three categories. FDA does not intend to act against compounding with a category 1 substance if its conditions are met. Category 2 marks significant safety risks. Category 3 lacks enough information to evaluate.",
      source: sources.p503a,
    },
    {
      text: "FDA does not intend to categorize substances nominated on or after January 7, 2025.",
      source: sources.p503a,
    },
    {
      text: "GHRP-2, GHRP-6 and ipamorelin are in category 2 for outsourcing facilities. Kisspeptin-10 is in category 2 for pharmacy compounding.",
      source: sources.risk,
    },
    {
      text: "For BPC-157, TB-500, CJC-1295 and several other peptides, the nominators withdrew. FDA still publishes its safety concerns about them. Withdrawal does not clear a substance for use.",
      source: sources.risk,
    },
    {
      text: "In July 2026 an FDA advisory committee discussed BPC-157, KPV, TB-500, MOTS-c, DSIP, Semax and epitalon. Its recommendations do not bind FDA.",
      source: sources.pcac,
    },
    {
      text: "FDA’s December 15, 2026 proposal does not name any of those seven. It proposes to keep AOD-9604, CJC-1295, ipamorelin, kisspeptin-10 and thymosin alpha-1 off the 503A list.",
      source: sources.rule,
    },
  ],
  compounds: ["ghrp-2", "ghrp-6", "ipamorelin", "kisspeptin", "bpc-157", "tb-500", "cjc-1295", "kpv", "mots-c", "dsip", "semax", "epithalon", "aod-9604", "thymosin-alpha-1"],
  checked: "2026-12-25",
};
