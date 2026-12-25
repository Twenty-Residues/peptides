import type { GlossaryRecord } from "../../../data/kinds";

export const desensitization: GlossaryRecord = {
  slug: "desensitization",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Desensitization",
  aka: ["receptor desensitization"],
  definition: "A weaker response after repeated or continuous stimulation of a receptor.",
  body: [
    "Within minutes, the receptor can be uncoupled from its signal. Over hours to days, cells can pull receptors inside and break them down.",
    "A study of one exposure cannot show whether the response fades with many.",
  ],
  sources: [
    { label: "Rajagopal and Shenoy, 2018 (receptor desensitization)", href: "https://pubmed.ncbi.nlm.nih.gov/28137506/" },
  ],
  compounds: [],
  related: ["receptor", "agonist"],
};
