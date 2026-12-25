import type { GlossaryRecord } from "../../../data/kinds";

export const importAlert: GlossaryRecord = {
  slug: "import-alert",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Import alert",
  aka: [],
  definition: "An FDA notice that certain products can be held at the US border without being examined first.",
  body: [
    "It names products and firms. Some firms can be exempted by name.",
    "Being held under an alert is not a laboratory finding about one shipment.",
  ],
  sources: [
    { label: "Import Alert 66-80 (FDA)", href: "https://www.accessdata.fda.gov/cms_ia/importalert_1186.html" },
    { label: "21 USC 381 (imports)", href: "https://www.govinfo.gov/link/uscode/21/381" },
  ],
  compounds: [],
  related: ["bulk-drug-substance"],
};
