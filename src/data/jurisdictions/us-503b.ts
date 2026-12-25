import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  usc353b: {
    label: "21 U.S.C. 353b (section 503B)",
    href: "https://www.govinfo.gov/link/uscode/21/353b",
  },
  n503b: {
    label: "FDA notice, May 1, 2026 (503B bulks list)",
    href: "https://www.govinfo.gov/content/pkg/FR-2026-05-01/html/2026-08552.htm",
  },
};

export const us503b: JurisdictionRecord = {
  slug: "us-503b",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "US",
  title: "Section 503B: outsourcing facilities",
  authority: "FDA",
  summary: "Section 503B covers facilities that register with FDA. FDA proposes to keep three GLP-1 drugs off its bulks list.",
  facts: [
    {
      text: "An outsourcing facility chooses to register with FDA. A licensed pharmacist must do or directly supervise the compounding.",
      source: sources.usc353b,
    },
    {
      text: "A facility may use a bulk substance only in two cases. FDA has listed it because of a clinical need, or the compounded drug is on FDA’s shortage list at the time.",
      source: sources.usc353b,
    },
    {
      text: "The drug may not be essentially a copy of an approved drug. Each bulk substance needs a valid certificate of analysis and a registered manufacturer.",
      source: sources.usc353b,
    },
    {
      text: "On May 1, 2026, FDA proposed not to put semaglutide, tirzepatide or liraglutide on the 503B list. We found no final decision as of December 25, 2026.",
      source: sources.n503b,
    },
    {
      text: "FDA does not count supply problems, such as backorders, as a clinical need. The shortage list is a separate route.",
      source: sources.n503b,
    },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide"],
  checked: "2026-12-25",
};
