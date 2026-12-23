# Proposed DATA_CONTRACT.md section

Status: awaiting approval. DATA_CONTRACT.md is unchanged. If approved, add the section below after "Phase 1F link graph".

---

## Editorial record kinds

[kinds.ts](data/kinds.ts) defines five record kinds and the check for monograph contraindications. Records are typed modules in `src/data/<kind>/`. `loadEditorial` in [catalog.ts](data/catalog.ts) validates and projects them. They stay outside [records.json](data/records.json), so the tables, the public exports and their counts do not change. `npm run data:validate` checks both.

Every record has a slug, a status (draft or published) and optional `updated` and `reviewed` dates. A draft is validated but never routed or listed. A published record needs an editorial review no older than its last update.

| Kind | Rule |
|---|---|
| glossary | A one-line definition of 30 words or fewer. No tier: a definition is not a claim. A term or alias can name only one entry. |
| guides | Sections with unique ids. A paragraph's source is null only when the text makes no claim about the evidence. |
| stacks | At least two catalog compounds and a nonempty evidence gap. The tier is derived, never authored: the weakest of the members' current best tiers. A member with no tier leaves the stack without one. |
| jurisdictions | A rule or register in one region, with a source for every fact and the date an editor last read it. The per-compound regional status stays in records.json. |
| register | Publication notices. Monograph notices in glances.ts feed it automatically. An authored entry covers only a notice no monograph carries. The affected paper is never its own notice. |

**Contraindications.** An optional block on the monograph. Each row has a basis (label, trial-exclusion, reported-harm or unresolved) and a source. Leave the block unset until it is reviewed. An empty list fails.

**Citation markers.** Where a record is still to be found, the source is the string `[CITATION NEEDED: <what to find>]`. It must name the missing record. In contraindications, a marker requires the unresolved basis, and the unresolved basis requires a marker. `node scripts/ledger.mjs` turns each marker into a work unit.
