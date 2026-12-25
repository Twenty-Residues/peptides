import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  dir: {
    label: "Directive 2001/83/EC (consolidated January 1, 2025)",
    href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02001L0083-20250101",
  },
  reg: {
    label: "Regulation (EC) No 726/2004 (consolidated January 28, 2022)",
    href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02004R0726-20220128",
  },
  newdir: {
    label: "Directive (EU) 2026/2649",
    href: "https://eur-lex.europa.eu/eli/dir/2026/2649/oj/eng",
  },
};

export const eu: JurisdictionRecord = {
  slug: "eu",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "EU",
  title: "European Union medicines law",
  authority: "European Union",
  summary: "A medicine needs an authorization before it goes on the EU market. New rules replace the current ones on December 24, 2028.",
  facts: [
    {
      text: "No medicine may be placed on the market of a member state without a marketing authorization. It can come from that state or from the Union.",
      source: sources.dir,
    },
    {
      text: "Some medicines must go through the Union route. They include those made with recombinant DNA technology and new active substances for diabetes.",
      source: sources.reg,
    },
    {
      text: "A Union authorization is valid in every member state.",
      source: sources.reg,
    },
    {
      text: "The directive does not cover a medicine that a pharmacy prepares for one patient on a prescription. Member states may also allow unauthorized medicines ordered by a health professional for an individual patient’s special needs. National rules differ.",
      source: sources.dir,
    },
    {
      text: "A medicine must be prescription-only if it is normally prescribed by a doctor to be injected.",
      source: sources.dir,
    },
    {
      text: "Directive (EU) 2026/2649 was published on December 3, 2026. It repeals the 2001 directive from December 24, 2028. It keeps an exemption for medicines a pharmacy prepares for an individual patient.",
      source: sources.newdir,
    },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide", "afamelanotide"],
  checked: "2026-12-25",
};
