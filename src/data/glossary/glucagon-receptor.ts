import type { GlossaryRecord } from "../../../data/kinds";

export const glucagonReceptor: GlossaryRecord = {
  slug: "glucagon-receptor",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Glucagon receptor",
  aka: [],
  definition: "The receptor for glucagon, a pancreatic hormone that prompts the liver to release glucose.",
  body: [
    "Retatrutide activates it alongside the GIP and GLP-1 receptors.",
    "Acting at three receptors makes the source of any one effect harder to separate.",
  ],
  sources: [
    { label: "Mayo et al., 2003 (IUPHAR, glucagon receptor family)", href: "https://pubmed.ncbi.nlm.nih.gov/12615957/" },
  ],
  compounds: ["retatrutide"],
  related: ["glp-1", "gip", "receptor"],
};
