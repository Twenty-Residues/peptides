import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  usc353a: {
    label: "21 U.S.C. 353a (section 503A)",
    href: "https://www.govinfo.gov/link/uscode/21/353a",
  },
  list: {
    label: "21 CFR 216.23 (503A bulks list)",
    href: "https://www.govinfo.gov/link/cfr/21/216?sectionnum=23&year=mostrecent",
  },
  rule: {
    label: "FDA proposed rule, December 15, 2026 (503A bulks list)",
    href: "https://www.govinfo.gov/content/pkg/FR-2026-12-15/html/2026-25439.htm",
  },
};

export const us503a: JurisdictionRecord = {
  slug: "us-503a",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "US",
  title: "Section 503A: pharmacy compounding",
  authority: "FDA",
  summary: "Section 503A lets a pharmacist or physician compound for a named patient. No peptide is on its list of permitted bulk substances.",
  facts: [
    {
      text: "The section covers a drug compounded for an identified patient on a valid prescription. A licensed pharmacist or physician must do the work. A pharmacist or physician may prepare limited quantities ahead of a prescription, based on past orders.",
      source: sources.usc353a,
    },
    {
      text: "A bulk substance qualifies in one of three ways. It meets a United States Pharmacopeia or National Formulary monograph. If there is no monograph, it is a component of an FDA-approved drug. Failing both, it is on FDA’s 503A bulks list.",
      source: sources.usc353a,
    },
    {
      text: "That list names six substances. None is a peptide.",
      source: sources.list,
    },
    {
      text: "A compounder may not regularly make what is essentially a copy of a commercially available drug.",
      source: sources.usc353a,
    },
    {
      text: "On December 15, 2026, FDA proposed to keep 17 more substances off the list. They include AOD-9604, CJC-1295, ipamorelin, kisspeptin-10 and thymosin alpha-1. The proposal is open for comment until February 16, 2027 and is not final.",
      source: sources.rule,
    },
    {
      text: "Listing is not approval. The rule says the data are inadequate to show that any drug compounded from a listed substance is safe or effective.",
      source: sources.list,
    },
  ],
  compounds: ["aod-9604", "cjc-1295", "ipamorelin", "kisspeptin", "thymosin-alpha-1"],
  checked: "2026-12-25",
};
