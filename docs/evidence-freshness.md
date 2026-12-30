# Citation integrity and evidence freshness

The weekly Evidence freshness workflow (Monday 06:37 UTC, or manual dispatch)
produces a dated, read-only editorial worklist. It complements the existing
Citation links workflow and the independent review-date and supersession checks.
It is not a medical review, a comprehensive literature search, or a
certificate of scientific validity.

## Coverage

The inventory is generated from the current registered claims (including
supersession context and revision), monograph references, molecular records,
published editorial records, comparisons, news, receptor observations,
experimental complexes, the publication-notice register, and regional
status citations. A source can have multiple citing paths. URLs are
deduplicated, then PubMed and PMC aliases are combined only when the NCBI
ID conversion service confirms the correspondence.

- NCBI PubMed: explicit forward retraction, correction, concern,
  republication and update relations, plus the Retracted Publication type.
  Reverse relations such as ErratumFor do not flag the notice itself as the
  affected paper. Exact affected-paper / notice / kind matches in the
  published register are documented rather than treated as new signals.
- RCSB PDB: archived entry identity, release status and major/minor revision
  compared with each reviewed experimental complex. A revision difference
  requires an editor to determine whether the scientific interpretation changed.
- Other URL types are counted as outside metadata coverage, not passed.
  DOI-only, regulatory-label, trial-registry, UniProt and EMDB revision
  monitoring are outside this release. The existing citation-link check
  checks URL availability within its own scope.

Official interfaces: [PMC ID converter](https://pmc.ncbi.nlm.nih.gov/tools/idconv/),
[PubMed corrections relations](https://dtd.nlm.nih.gov/ncbi/pubmed/doc/out/250101/el-CommentsCorrections.html),
[RCSB Data API](https://data.rcsb.org/redoc/index.html).

## Interpreting results

- **review**: new notice, unresolved notice identity, or archive revision change.
- **unavailable**: missing or incomplete metadata, an unconfirmed PMC mapping,
  a provider error, or a mismatched archive record. Retry and verify manually.
- **documented**: all returned forward notices have exact register matches.
- **no_signal**: no monitored change was returned; this does not mean the source
  is reliable, current in all respects, or free from other notices.

Inspect the Actions run summary and download the full JSON report and inventory
from its artifact (30-day retention). A review signal, unavailable record or
uncited registered claim makes the workflow fail for attention. The separate
scheduled workflow does not block ordinary builds. A missing report is a failed
scan, not a clean result. An editor should inspect the primary record and
citing contexts before making a correction through a separate PR. Neither the
monitor nor a clean scan changes published claims, evidence tiers, review dates
or register records.

## Local use

From the repository root, after installing dependencies:

```sh
node --import tsx scripts/evidence-inventory.ts > /tmp/evidence-inventory.json
python3 -B scripts/evidence_freshness.py /tmp/evidence-inventory.json /tmp/evidence-freshness
```

Network access is required for a live scan. Deterministic, network-free
fixtures run in normal CI:

```sh
python3 -B scripts/test_evidence_freshness.py
node --import tsx --test src/lib/citation-inventory.test.ts data/links.test.ts
```
