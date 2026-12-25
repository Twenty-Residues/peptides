import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  ps: {
    label: "Poisons Standard, October 2026",
    href: "https://www.legislation.gov.au/F2026L01327/latest/text",
  },
  act: {
    label: "Therapeutic Goods Act 1989",
    href: "https://www.legislation.gov.au/C2004A03952/latest/text",
  },
  regs: {
    label: "Therapeutic Goods Regulations 1990",
    href: "https://www.legislation.gov.au/F1996B00406/latest/text",
  },
};

export const au: JurisdictionRecord = {
  slug: "au",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "AU",
  title: "Australian medicines scheduling",
  authority: "Therapeutic Goods Administration",
  summary: "Australia names many peptides as prescription-only. For some, possession without authority is barred.",
  facts: [
    {
      text: "Schedule 4 of the Poisons Standard lists prescription-only medicines. It names AOD-9604, BPC-157, CJC-1295, GHRP-2, GHRP-6, hexarelin, ipamorelin, melanotan II, sermorelin, TB-500 and thymosin beta-4. It also names afamelanotide, liraglutide, semaglutide and tirzepatide.",
      source: sources.ps,
    },
    {
      text: "Appendix D says some of these must not be possessed without authority, such as a legal prescription. They include AOD-9604, BPC-157, CJC-1295, GHRP-2, GHRP-6, hexarelin, ipamorelin, TB-500 and thymosin beta-4.",
      source: sources.ps,
    },
    {
      text: "A peptide missing from the list by name may still be covered. Entries extend to salts and derivatives, and some cover whole groups.",
      source: sources.ps,
    },
    {
      text: "It is an offense to import, make or supply a human medicine that is not registered or listed, unless an exemption or approval applies.",
      source: sources.act,
    },
    {
      text: "One exemption covers medicines imported to treat the importer or their immediate family. It has quantity limits. A Schedule 4 medicine also needs a doctor’s written authority.",
      source: sources.regs,
    },
    {
      text: "Another exemption covers medicines compounded for a particular person. It excludes medicines that contain GLP-1 receptor agonist analogues.",
      source: sources.regs,
    },
  ],
  compounds: ["aod-9604", "bpc-157", "cjc-1295", "ghrp-2", "ghrp-6", "hexarelin", "ipamorelin", "melanotan-ii", "sermorelin", "tb-500", "thymosin-beta-4", "afamelanotide", "liraglutide", "semaglutide", "tirzepatide"],
  checked: "2026-12-25",
};
