import type { JurisdictionRecord } from "../../../data/kinds";

const alert = {
  label: "Import Alert 66-80 (FDA)",
  href: "https://www.accessdata.fda.gov/cms_ia/importalert_1186.html",
};

export const usImportAlert6680: JurisdictionRecord = {
  slug: "us-import-alert-66-80",
  status: "draft",
  region: "US",
  title: "Import Alert 66-80",
  authority: "FDA",
  summary: "The alert covers bulk GLP-1 ingredients at the border. It does not grade any finished product.",
  facts: [
    { text: "The alert allows detention without physical examination of GLP-1 receptor agonist bulk drug substances.", source: alert },
    { text: "The Green List names the firms and drugs excluded from detention.", source: alert },
    { text: "Covered product codes include semaglutide, tirzepatide and liraglutide.", source: alert },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide"],
  // The last documented editorial reading, logged in src/lib/news.ts.
  checked: "2026-11-30",
};
