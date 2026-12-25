import type { GlossaryRecord } from "../../../data/kinds";

export const selectivity: GlossaryRecord = {
  slug: "selectivity",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Selectivity",
  aka: ["receptor selectivity"],
  definition: "How strongly a molecule favors one target over others.",
  body: [
    "Selectivity is relative. A molecule that prefers one receptor at a low concentration can reach others at a higher one.",
    "Check which targets were tested. An untested target is unknown, not spared.",
  ],
  sources: [],
  compounds: ["ipamorelin", "ghrp-6"],
  related: ["affinity", "receptor"],
};
