# Molecular architecture pilot

This presentation layer separates molecular identity from the strength or
direction of clinical evidence. It does not amend a claim, review date,
regulatory classification, canonical URL, or the evidence dataset.

All existing sequences and eight reviewed schematics remain available in a
linkable Molecular identity section. Residue colors no longer inherit an
efficacy tier, including the catalog and search previews. A sequence explorer
or selected-feature schematic is a notation, not an experimental conformation.

## Eight existing catalog records

Insulin and oxytocin are outside the current catalog; bremelanotide and the
TB-500 fragment take their places. The following fixed PubChem records were
checked on 2026-12-27. Masses are database-computed average molar masses for
the stated form, not monoisotopic masses or measurements of any sample.

| Record | PubChem CID | Form | Average g/mol |
| --- | --- | --- | ---: |
| Semaglutide | [56843331](https://pubchem.ncbi.nlm.nih.gov/compound/56843331) | Lipidated analog | 4114 |
| Tirzepatide | [156588324](https://pubchem.ncbi.nlm.nih.gov/compound/156588324) | Lipidated analog | 4813 |
| Bremelanotide | [9941379](https://pubchem.ncbi.nlm.nih.gov/compound/9941379) | Free acid | 1025.2 |
| Melanotan II | [92432](https://pubchem.ncbi.nlm.nih.gov/compound/92432) | Amidated | 1024.2 |
| GHK-Cu | [71587328](https://pubchem.ncbi.nlm.nih.gov/compound/71587328) | Charged prezatide copper complex | 402.92 |
| BPC-157 | [9941957](https://pubchem.ncbi.nlm.nih.gov/compound/9941957) | Linear peptide | 1419.5 |
| Thymosin β4 | [16132341](https://pubchem.ncbi.nlm.nih.gov/compound/16132341) | Mature N-acetylated chain | 4963 |
| TB-500 | [62707662](https://pubchem.ncbi.nlm.nih.gov/compound/62707662) | N-acetylated seven-residue fragment | 889.0 |

The BPC-157 database record matches the sequence but is not primary
experimental verification. GHK-Cu's database formula is for a specified
charged species; a residue strip cannot describe metal coordination. The
thymosin β4 mass is for the acetylated mature sequence, not the precursor.
These qualifications appear alongside the properties. No experimental 3D
plate is presented for the other six pilot records: that is a limitation of
this curated presentation, not an assertion that no deposition exists.

## Experimental plate provenance

The owner’s PeptideHormone.com research repository supplies three existing
coordinate-derived PyMOL renders. They are reused as scientific assets, not
as templates, editorial copy or a second brand. The files are unchanged,
384 × 576 transparent WebP, each under 27 KB. No new molecular coordinates
were generated. No publisher illustration or AI-generated molecular image
is used. The image and original mmCIF SHA-256 values are pinned in
`src/lib/molecular-records.ts`, and tests verify local asset hashes.

Source repository: [utilityincoming/peptidehormone at ab5753f](https://github.com/utilityincoming/peptidehormone/tree/ab5753ffd07e63c16482c4a1cc7a8bc59a5a2a7a).
Source paths: `public/artwork/{semaglutide,tirzepatide}/*-complex-384.webp`;
metadata: `src/lib/structures/{semaglutide,tirzepatide}-receptors.json`.
The original render and validation workflow belongs to that archive.
The PDB coordinates are public archival data; see the [wwPDB usage policy](https://www.wwpdb.org/about/usage-policies).

| Plate | Deposit | Method | Peptide chain | Modeled residues |
| --- | --- | --- | --- | --- |
| 7ki0.webp | [7KI0](https://www.rcsb.org/structure/7KI0) | Cryo-EM, 2.50 Å | P | 7–36 in GLP-1 numbering (30/31) |
| 7rgp.webp | [7RGP](https://www.rcsb.org/structure/7RGP) | Cryo-EM, 2.90 Å | P | 1–31 (31/39) |
| 7rbt.webp | [7RBT](https://www.rcsb.org/structure/7RBT) | Cryo-EM, 3.08 Å | P | 1–32 (32/39) |

The plates show receptor-bound models, not isolated complete molecules.
Unresolved tails, lipid groups and other complex components are not shown.
The deposits and primary papers are linked directly in the figures.
The source ID, experimental method and resolution were checked against the
RCSB records. Chain coverage and render hashes come from the pinned research
archive's metadata; the original mmCIF was not independently downloaded and
re-rendered in this change.

## Extending the pilot

Add a record only after confirming the exact chemical form, fixed identifier,
and computed property. The registry matches the existing sequence, note and
source label/URL; an editorial change suppresses the extra record until rechecked.
Keep any new model's scope, missing residues, experimental method, accession,
paper, coordinate hash and asset hash. Never substitute a prediction for a
missing experimental record. New molecular citations participate in fixed
source and weekly URL checks without being counted as clinical evidence.

Next: use permanent identifiers for claim-level records and their revision
history, then connect molecular families, targets and biological pathways.
