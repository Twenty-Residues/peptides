import type { GlossaryRecord } from "../../../data/kinds";

export const affinity: GlossaryRecord = {
  slug: "affinity",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Affinity",
  aka: ["binding affinity"],
  definition: "How tightly a molecule binds its target.",
  body: [
    "It is often reported as a dissociation constant, Kd. A lower Kd means tighter binding.",
    "Tight binding is not a strong effect. An antagonist can bind tightly and activate nothing.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: ["cjc-1295"],
  related: ["ligand", "receptor"],
};
