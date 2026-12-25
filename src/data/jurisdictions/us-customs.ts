import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  usc381: {
    label: "21 U.S.C. 381 (imports)",
    href: "https://www.govinfo.gov/link/uscode/21/381",
  },
  pers: {
    label: "FDA – Personal importation",
    href: "https://www.fda.gov/industry/import-basics/personal-importation",
  },
  cbp: {
    label: "US Customs and Border Protection – Prohibited and restricted items",
    href: "https://www.cbp.gov/travel/us-citizens/know-before-you-go/prohibited-and-restricted-items",
  },
};

export const usCustoms: JurisdictionRecord = {
  slug: "us-customs",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "US",
  title: "Importing medicines",
  authority: "FDA and US Customs and Border Protection",
  summary: "In most circumstances, federal law bars a person from importing an unapproved drug, even for personal use.",
  facts: [
    {
      text: "A drug that appears adulterated, misbranded or unapproved must be refused admission.",
      source: sources.usc381,
    },
    {
      text: "FDA says it is illegal, in most circumstances, for individuals to import drugs for personal use. Approval in another country does not change that.",
      source: sources.pers,
    },
    {
      text: "FDA staff may be more permissive in narrow cases. One example is a serious condition with no effective treatment available in the US. The guidance then lists further conditions. It is discretion, not a right.",
      source: sources.pers,
    },
    {
      text: "FDA would refuse a personal shipment that appears commercial, appears to pose a serious health risk, or is on an import alert.",
      source: sources.pers,
    },
    {
      text: "Refused goods are destroyed unless they are exported in time. FDA may destroy some low-value refused drugs without offering the chance to export them.",
      source: sources.usc381,
    },
    {
      text: "Customs and Border Protection refers travelers to FDA’s rules on medicines.",
      source: sources.cbp,
    },
  ],
  compounds: [],
  checked: "2026-12-25",
};
