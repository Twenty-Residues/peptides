import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  ca1: {
    label: "Health Canada advisory, April 9, 2026 (injectable peptides)",
    href: "https://recalls-rappels.canada.ca/en/alert-recall/think-twice-injecting-peptides-bought-online-unauthorized-products-can-seriously-harm",
  },
  ca3: {
    label: "Health Canada advisory, November 12, 2026 (contaminated peptides)",
    href: "https://recalls-rappels.canada.ca/en/alert-recall/health-canada-warns-about-unauthorized-peptides-including-contaminated-injectable",
  },
};

export const ca: JurisdictionRecord = {
  slug: "ca",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "CA",
  title: "Canadian rules on peptide drugs",
  authority: "Health Canada",
  summary: "Health Canada generally regulates peptides as prescription drugs. A “research use only” label does not exempt a product.",
  facts: [
    {
      text: "Health Canada says peptides are generally regulated as prescription drugs. It says unauthorized drug products are illegal in Canada.",
      source: sources.ca1,
    },
    {
      text: "An authorized drug carries an eight-digit Drug Identification Number on its label. Health Canada’s Drug Product Database shows whether a drug is authorized.",
      source: sources.ca1,
    },
    {
      text: "Labels such as “For Research Use Only” do not make a product legal or exempt it from the rules.",
      source: sources.ca1,
    },
    {
      text: "Health Canada has seized unauthorized injectable peptides. Its examples include BPC-157, CJC-1295, DSIP, epitalon, GHK-Cu, ipamorelin, KPV, melanotan II, MOTS-c, SS-31, TB-500 and retatrutide.",
      source: sources.ca1,
    },
    {
      text: "In November 2026, laboratory testing found bacteria in an injectable peptide product seized from an Ottawa store.",
      source: sources.ca3,
    },
  ],
  compounds: ["bpc-157", "cjc-1295", "dsip", "epithalon", "ghk-cu", "ipamorelin", "kpv", "melanotan-ii", "mots-c", "ss-31", "tb-500", "retatrutide"],
  checked: "2026-12-25",
};
