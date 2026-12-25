import type { RegisterRecord } from "../../../data/kinds";

export const register: RegisterRecord[] = [
  {
    slug: "concern-25187433",
    status: "published",
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    kind: "concern",
    affected: { label: "Benoist et al., 2014 (J Pharmacol Exp Ther)", href: "https://pubmed.ncbi.nlm.nih.gov/25187433/" },
    notices: [
      { label: "Journal Notice of Concern, 2021 (Benoist et al., 2014)", href: "https://pubmed.ncbi.nlm.nih.gov/34551987/" },
    ],
    text: "The journal published a notice of concern about the 2014 mechanism paper in 2021. A separate entry records its later retraction.",
    compounds: ["dihexa"],
  },
  {
    slug: "correction-11371646",
    status: "published",
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    kind: "correction",
    affected: { label: "Hashimoto et al., 2001 (PNAS)", href: "https://pubmed.ncbi.nlm.nih.gov/11371646/" },
    notices: [
      { label: "PNAS correction, October 2001 (Hashimoto et al.)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC60143/" },
    ],
    text: "The authors corrected a gene database number and added to their discussion. They wrote that there was no proof the body produces humanin.",
    compounds: ["humanin"],
  },
  {
    slug: "correction-28237263",
    status: "published",
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    kind: "correction",
    affected: { label: "le Roux et al., 2017 (SCALE, 160 weeks)", href: "https://pubmed.ncbi.nlm.nih.gov/28237263/" },
    notices: [
      { label: "Lancet correction, 2017 (le Roux et al.)", href: "https://pubmed.ncbi.nlm.nih.gov/28314566/" },
    ],
    text: "The journal corrected this liraglutide trial report in 2017. PubMed links the correction but does not say what changed, and we have not read the full notice.",
    compounds: ["liraglutide"],
  },
];
