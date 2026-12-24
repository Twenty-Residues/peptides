import type { GlossaryRecord } from "../../../data/kinds";

export const copperComplex: GlossaryRecord = {
  slug: "copper-complex",
  status: "draft",
  term: "Copper complex",
  aka: ["copper peptide"],
  definition: "A molecule holding a copper ion, such as the peptide GHK bound to copper.",
  body: [
    "GHK and GHK-Cu are not two names for one thing. The first is the free peptide. The second carries the metal.",
    "A result for the complex does not show which part did the work.",
  ],
  sources: [],
  compounds: ["ghk-cu"],
  related: ["peptide"],
};
