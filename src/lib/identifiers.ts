export type PeptideIdentifier = {
  slug: string;
  name: string;
  entity: string;
  pubchemCid: number;
  pubchemName: string;
  pubchemUrl: string;
  cas: string | null;
  sequence: string | null;
  note: string;
  source: string;
};

export const identifiersReviewedOn = "2027-01-02";

/**
 * Curated PubChem compound links. A CID identifies the exact PubChem record,
 * not every salt, formulation, conjugate or material sold under a similar name.
 * Empty fields are intentionally omitted rather than inferred.
 */
export const peptideIdentifiers: readonly PeptideIdentifier[] = [
  {
    slug: "bpc-157",
    name: "BPC-157",
    entity: "BPC-157 free-base molecular record",
    pubchemCid: 9941957,
    pubchemName: "Bpc-157",
    pubchemUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/9941957",
    cas: "137525-51-0",
    sequence: "GEPPPGKPADDAGLV",
    note: "PubChem lists the 15-residue sequence and also includes depositor-supplied salt synonyms. This CID should not be treated as an identifier for every salt form.",
    source: "PubChem compound record; sequence and CAS shown in the record.",
  },
  {
    slug: "ghk-cu",
    name: "GHK-Cu",
    entity: "Prezatide copper (copper complex)",
    pubchemCid: 71587328,
    pubchemName: "Prezatide copper",
    pubchemUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/71587328",
    cas: "89030-95-5",
    sequence: null,
    note: "This record is the copper complex, not the uncomplexed GHK tripeptide. PubChem identifies GHK as a parent component; do not collapse the parent peptide and copper complex into one chemical identity.",
    source: "PubChem compound record; parent/component relationship and synonyms shown in the record.",
  },
  {
    slug: "semaglutide",
    name: "Semaglutide",
    entity: "Semaglutide molecular record",
    pubchemCid: 56843331,
    pubchemName: "Semaglutide",
    pubchemUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/56843331",
    cas: "910463-68-2",
    sequence: null,
    note: "The PubChem record includes a modified peptide and lipid-containing structure. A simple unmodified one-letter sequence would omit relevant structural modifications.",
    source: "PubChem compound record; computed descriptors and external identifiers shown in the record.",
  },
  {
    slug: "tesamorelin",
    name: "Tesamorelin",
    entity: "Tesamorelin molecular record",
    pubchemCid: 16137828,
    pubchemName: "Tesamorelin",
    pubchemUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/16137828",
    cas: "218949-48-5",
    sequence: null,
    note: "The PubChem record describes the peptide analogue and lists tesamorelin acetate as a related active-moiety/salt context. The CID is not a blanket identifier for every formulation.",
    source: "PubChem compound record; sequence and formula are recorded on the upstream page.",
  },
  {
    slug: "tirzepatide",
    name: "Tirzepatide",
    entity: "Tirzepatide molecular record",
    pubchemCid: 156588324,
    pubchemName: "Tirzepatide",
    pubchemUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/156588324",
    cas: "2023788-19-2",
    sequence: null,
    note: "A chemically modified, lipidated peptide. Do not represent it as an unmodified 39-residue sequence or assume that a salt/formulation has the same record identifier.",
    source: "PubChem compound record; molecular formula and molecular weight shown in the record.",
  },
];

export function identifierForSlug(slug: string): PeptideIdentifier | undefined {
  return peptideIdentifiers.find(record => record.slug === slug);
}
