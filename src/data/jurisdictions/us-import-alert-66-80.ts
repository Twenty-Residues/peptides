import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  alert: {
    label: "Import Alert 66-80 (FDA)",
    href: "https://www.accessdata.fda.gov/cms_ia/importalert_1186.html",
  },
};

export const usImportAlert6680: JurisdictionRecord = {
  slug: "us-import-alert-66-80",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "US",
  title: "Import Alert 66-80",
  authority: "FDA",
  summary: "The alert covers bulk GLP-1 ingredients at the border. It does not grade any finished product.",
  facts: [
    {
      text: "The alert lets FDA staff detain shipments of bulk GLP-1 ingredients without physically examining them.",
      source: sources.alert,
    },
    {
      text: "The reason given is manufacturing quality. FDA evaluated 48 sites that make these ingredients and found 21% noncompliant.",
      source: sources.alert,
    },
    {
      text: "A Green List names the firms and ingredients excluded from detention. A firm can ask to be added by showing that its manufacturing meets the rules.",
      source: sources.alert,
    },
    {
      text: "The product codes cover semaglutide, tirzepatide and liraglutide. They also include general codes for peptides, hormones and diabetes ingredients that have no code of their own.",
      source: sources.alert,
    },
    {
      text: "The alert is guidance to FDA field staff. It says it does not bind FDA or the public. The version we read was published on November 25, 2026.",
      source: sources.alert,
    },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide"],
  checked: "2026-12-25",
};
