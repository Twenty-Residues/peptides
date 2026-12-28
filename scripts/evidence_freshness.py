#!/usr/bin/env python3
"""Editorial triage, not a clinical validity verdict. Network is optional in CI tests.
Providers: NCBI PMC ID converter + PubMed EFetch; RCSB entry metadata.
Only explicit forward notice relations are flagged; reverse notice records are not
misclassified as retracted original papers. Exact known notice links are retained.
"""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import time
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

NOTICE_TYPES = {
    "RetractionIn": "retraction", "RetractedandRepublishedIn": "retraction",
    "ExpressionOfConcernIn": "concern", "ErratumIn": "correction",
    "CorrectedandRepublishedIn": "correction", "RepublishedIn": "correction",
    "UpdateIn": "update",
}
PMC = "https://pmc.ncbi.nlm.nih.gov/tools/idconv/api/v1/articles/"
PUBMED = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
PDB = "https://data.rcsb.org/rest/v1/core/entry/"


def chunks(ids, size=50):
    return [ids[i:i + size] for i in range(0, len(ids), size)]


def retrieve(url):
    # Sequential requests stay under the unauthenticated NCBI rate limit.
    # Bounded attempts; incomplete coverage is never reported as clean.
    for attempt in range(2):
        time.sleep(0.4 if attempt == 0 else 2)
        try:
            with urlopen(Request(url, headers={"User-Agent": "Peptides.info evidence audit (+https://peptides.info/about)"}), timeout=20) as reply:
                body = reply.read(8_000_001)
                if len(body) > 8_000_000:
                    raise ValueError("response too large")
                return body
        except (OSError, ValueError) as error:
            last = error
    raise last


def parse_pmc(body, requested):
    data = json.loads(body)
    if data.get("status") != "ok" or not isinstance(data.get("records"), list):
        raise ValueError("Invalid PMC converter response")
    mapping = {}
    for row in data["records"]:
        pmcid = str(row.get("pmcid", "")).lower()
        pmid = str(row.get("pmid", ""))
        if pmcid in requested and re.fullmatch(r"[1-9]\d*", pmid):
            if pmcid in mapping and mapping[pmcid] != pmid:
                raise ValueError("Ambiguous PMCID mapping")
            mapping[pmcid] = pmid
    return mapping


def parse_pubmed(body, requested):
    root = ET.fromstring(body)
    if root.tag != "PubmedArticleSet" or root.find(".//ERROR") is not None:
        raise ValueError("Invalid PubMed article response")
    rows = {}
    for article in root.findall("PubmedArticle"):
        citation = article.find("MedlineCitation")
        if citation is None:
            continue
        pmid = citation.findtext("PMID")
        if pmid not in requested:
            continue
        if pmid in rows:
            raise ValueError("Duplicate PubMed ID")
        types = {n.text for n in citation.findall("Article/PublicationTypeList/PublicationType")}
        if not types or None in types:
            continue  # incomplete article metadata is unavailable, not clean
        notices = []
        for n in citation.findall("CommentsCorrectionsList/CommentsCorrections"):
            relation = n.get("RefType")
            if relation in NOTICE_TYPES:
                linked = n.findtext("PMID")
                notices.append({"kind": NOTICE_TYPES[relation], "relation": relation,
                                "notice_pmid": linked if linked and re.fullmatch(r"[1-9]\d*", linked) else None})
        if "Retracted Publication" in types and not any(n["kind"] == "retraction" for n in notices):
            notices.append({"kind": "retraction", "relation": "Retracted Publication", "notice_pmid": None})
        rows[pmid] = notices
    return rows


def parse_structure(body, record):
    data = json.loads(body)
    info = data["rcsb_accession_info"]
    if data["rcsb_id"].upper() != record["pdb"] or info.get("status_code") != "REL":
        raise ValueError("Archive identity or release status mismatch")
    major, minor = info["major_revision"], info["minor_revision"]
    if type(major) is not int or type(minor) is not int or major < 1 or minor < 0:
        raise ValueError("Invalid archive revision")
    return f"{major}.{minor}"


def summarize(inventory, fetch=retrieve):
    if inventory.get("schema") != 1:
        raise ValueError("Unsupported inventory schema")
    sources = inventory["sources"]
    by_url = {s["url"]: s for s in sources}
    pmc_ids = sorted({s["identifier"].split(":")[1] for s in sources if (s["identifier"] or "").startswith("pmcid:")})
    mapping = {}
    for batch in chunks(pmc_ids):
        try:
            url = PMC + "?" + urlencode({"ids": ",".join(s.upper() for s in batch), "format": "json", "tool": "peptides_info", "email": "corrections@peptides.info"})
            mapping.update(parse_pmc(fetch(url), batch))
        except (OSError, ValueError, KeyError, AttributeError, TypeError):
            pass  # each absent source gets an explicit unavailable row below

    def pmid_for(source):
        identifier = source["identifier"] or ""
        if identifier.startswith("pmid:"):
            return identifier.split(":")[1]
        if identifier.startswith("pmcid:"):
            return mapping.get(identifier.split(":")[1])
        return None

    by_pmid = defaultdict(list)
    unmapped = []
    for s in sources:
        pmid = pmid_for(s)
        if pmid:
            by_pmid[pmid].append(s)
        elif s["identifier"]:
            unmapped.append(s)
    known = defaultdict(list)
    for entry in inventory["known_notices"]:
        affected = pmid_for(by_url[entry["affected"]])
        if affected:
            for url in entry["notices"]:
                linked = pmid_for(by_url[url])
                if linked:
                    known[(affected, entry["kind"], linked)].append(entry["path"])
    returned = {}
    for batch in chunks(sorted(by_pmid)):
        try:
            url = PUBMED + "?" + urlencode({"db": "pubmed", "id": ",".join(batch), "retmode": "xml", "tool": "peptides_info", "email": "corrections@peptides.info"})
            returned.update(parse_pubmed(fetch(url), batch))
        except (OSError, ValueError, ET.ParseError, KeyError, TypeError):
            pass
    rows = []
    for pmid, refs in sorted(by_pmid.items()):
        if pmid not in returned:
            rows.append({"type": "literature", "id": pmid, "status": "unavailable", "reason": "PubMed record missing or request failed", "sources": refs, "notices": []})
            continue
        notices = []
        for n in returned[pmid]:
            acknowledged = known.get((pmid, n["kind"], n["notice_pmid"]), [])
            notices.append({**n, "registered_at": acknowledged})
        status = "review" if any(not n["registered_at"] for n in notices) else "documented" if notices else "no_signal"
        rows.append({"type": "literature", "id": pmid, "status": status, "sources": refs, "notices": notices})
    for s in unmapped:
        rows.append({"type": "literature", "id": s["identifier"], "status": "unavailable", "reason": "No confirmed PMID mapping", "sources": [s], "notices": []})
    for record in inventory["structures"]:
        try:
            revision = parse_structure(fetch(PDB + record["pdb"]), record)
            status = "no_signal" if revision == record["revision"] else "review"
            rows.append({"type": "structure", "id": record["pdb"], "status": status, "expected": record["revision"],
                         "observed": revision, "path": record["path"]})
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            rows.append({"type": "structure", "id": record["pdb"], "status": "unavailable", "reason": "Archive metadata missing or invalid", "path": record["path"], "expected": record["revision"]})
    return {
        "schema": 1, "scanned_at": datetime.now(timezone.utc).isoformat(),
        "source_count": len(sources), "literature_urls": sum(bool(s["identifier"]) for s in sources),
        "out_of_scope_urls": sum(not s["identifier"] for s in sources),
        "structure_count": len(inventory["structures"]), "uncited_claims": inventory["uncited_claims"],
        "counts": dict(Counter(r["status"] for r in rows)), "rows": rows,
    }


def markdown(report):
    counts = report["counts"]
    lines = ["# Evidence freshness — editorial worklist", "",
             f"Scan: {report['scanned_at']}",
             f"Inventory: {report['source_count']} citation URLs; {report['literature_urls']} PubMed/PMC URLs; {report['structure_count']} structural revisions.",
             f"Outside metadata coverage: {report['out_of_scope_urls']} URLs (existing link liveness workflow handles its own scope).",
             " · ".join(f"{k}: {counts.get(k, 0)}" for k in ("review", "unavailable", "documented", "no_signal")), "",
             "No signal means no monitored notice or revision difference was returned; it does not verify scientific validity. No public content or review date has changed.", "",
             "## Needs editorial attention", ""]
    for row in report["rows"]:
        if row["status"] not in ("review", "unavailable"):
            continue
        lines.append(f"- **{row['status']} · {row['type']} {row['id']}**")
        if row["type"] == "structure":
            lines.append(f"  - {row['path']}: reviewed revision {row['expected']}, observed {row.get('observed', 'unavailable')}")
        else:
            for n in row["notices"]:
                if not n["registered_at"]:
                    lines.append(f"  - {n['relation']}: PMID {n['notice_pmid'] or 'not supplied'}")
            for source in row["sources"]:
                lines.append(f"  - {source['url']}")
                lines.extend(f"    - {c['path']} ({c['role']})" for c in source["contexts"])
        if row.get("reason"):
            lines.append(f"  - {row['reason']}")
    if report["uncited_claims"]:
        lines.append("\nUncited registered claim IDs: " + ", ".join(report["uncited_claims"]))
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("inventory", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    report = summarize(json.loads(args.inventory.read_text()))
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    summary = markdown(report)
    (args.output / "summary.md").write_text(summary)
    print(summary)
    # A failed scan or a review signal gets attention, never an automatic edit.
    return int(bool(report["counts"].get("review") or report["counts"].get("unavailable") or report["uncited_claims"]))


if __name__ == "__main__":
    raise SystemExit(main())
