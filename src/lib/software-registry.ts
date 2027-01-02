export type SoftwareKind = "Sequence analysis" | "Feature extraction" | "Cheminformatics" | "Antimicrobial discovery" | "Proteomics" | "Reference database";
export type LicenseStatus = "MIT" | "GPL-3.0" | "CC BY 4.0 data; verify software terms" | "MIT code / CC BY 4.0 data" | "Review upstream terms" | "No license declared";

export type SoftwareRecord = {
  id: string;
  name: string;
  kind: SoftwareKind;
  summary: string;
  repository: string;
  license: LicenseStatus;
  reuse: string;
  evidence: string;
};

export const softwareReviewedOn = "2027-01-02";

export const softwareRecords: readonly SoftwareRecord[] = [
  {
    id: "peptides-py",
    name: "peptides.py",
    kind: "Sequence analysis",
    summary: "Python library for amino-acid sequence descriptors, physicochemical properties, hydrophobicity, charge and sequence indices.",
    repository: "https://github.com/althonos/peptides.py",
    license: "GPL-3.0",
    reuse: "The repository declares GPL-3.0. Review its terms and dependency implications before incorporating code into another project.",
    evidence: "Project README and repository license metadata.",
  },
  {
    id: "pfeature",
    name: "Pfeature",
    kind: "Feature extraction",
    summary: "Feature extraction for peptide and protein sequences, including composition and physicochemical descriptors.",
    repository: "https://github.com/raghavagps/Pfeature",
    license: "GPL-3.0",
    reuse: "The repository declares GPL-3.0. Treat reuse of source code differently from linking to or independently reproducing published methods.",
    evidence: "Project README and repository license metadata.",
  },
  {
    id: "pep-fun",
    name: "PepFun",
    kind: "Cheminformatics",
    summary: "Python protocols and utilities for peptide bioinformatics and cheminformatics workflows.",
    repository: "https://github.com/rochoa85/PepFun",
    license: "MIT",
    reuse: "The repository declares MIT. Confirm the current LICENSE file and any bundled third-party components before redistribution.",
    evidence: "Repository README and LICENSE.",
  },
  {
    id: "macrel",
    name: "Macrel",
    kind: "Antimicrobial discovery",
    summary: "Computational identification and characterization of antimicrobial peptides in metagenomic and genomic data.",
    repository: "https://github.com/BigDataBiology/macrel",
    license: "Review upstream terms",
    reuse: "Repository metadata has reported an Other / NOASSERTION license value. Do not assume source-code reuse is permitted; inspect the current LICENSE and obtain clarification if needed.",
    evidence: "Repository README and GitHub license metadata.",
  },
  {
    id: "peptide-shaker",
    name: "PeptideShaker",
    kind: "Proteomics",
    summary: "Proteomics identification-validation and interpretation software that can support peptide-spectrum identification workflows.",
    repository: "https://github.com/CompOmics/peptide-shaker",
    license: "No license declared",
    reuse: "A public repository without a declared license is not an open-source reuse grant. Link to the project; do not copy or redistribute its code without permission.",
    evidence: "Repository README and repository root as reviewed.",
  },
  {
    id: "satpdb",
    name: "SATPdb",
    kind: "Reference database",
    summary: "Structurally annotated therapeutic-peptide database integrating records from multiple public peptide resources, with experimental and predicted structural annotations.",
    repository: "https://github.com/raghavagps/SATPdb",
    license: "CC BY 4.0 data; verify software terms",
    reuse: "The cited SATPdb article is open access under CC BY 4.0. Verify the license and provenance of each database export or repository artifact separately before reuse.",
    evidence: "Repository README; Singh et al., Nucleic Acids Research (2016), doi:10.1093/nar/gkv1114.",
  },
  {
    id: "peplife2",
    name: "PEPlife2",
    kind: "Reference database",
    summary: "Curated peptide and protein half-life records with assay context, modifications, sequence information and source references.",
    repository: "https://github.com/raghavagps/PEPlife2",
    license: "MIT code / CC BY 4.0 data",
    reuse: "The repository identifies MIT for software and CC BY 4.0 for its database content. Preserve attribution and verify the current license files and record-level source rights.",
    evidence: "Project README; Alam et al., bioRxiv (2025), doi:10.1101/2025.05.13.653654.",
  },
];

export function softwareLicenseCaution(record: SoftwareRecord): boolean {
  return record.license === "Review upstream terms" || record.license === "No license declared" || record.license === "CC BY 4.0 data; verify software terms";
}
