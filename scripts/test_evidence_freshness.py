import json
import unittest
from urllib.parse import urlparse, parse_qs
from evidence_freshness import summarize, markdown, parse_pmc, parse_pubmed, parse_structure


def source(identifier, url):
    return {"identifier": identifier, "url": url, "source_id": identifier,
            "contexts": [{"path": "/peptides/example#claim-example", "role": "claim"}]}


def article(pmid, relations="", publication_type="Journal Article"):
    return f"""<PubmedArticle><MedlineCitation><PMID>{pmid}</PMID>
    <Article><PublicationTypeList><PublicationType>{publication_type}</PublicationType></PublicationTypeList></Article>
    <CommentsCorrectionsList>{relations}</CommentsCorrectionsList></MedlineCitation></PubmedArticle>"""


def notice(kind, pmid=""):
    return f'<CommentsCorrections RefType="{kind}">{f"<PMID>{pmid}</PMID>" if pmid else ""}</CommentsCorrections>'


class EvidenceTest(unittest.TestCase):
    def test_aliases_exact_notice_matching_and_fail_closed(self):
        sources = [source("pmid:" + str(i), "https://pubmed.ncbi.nlm.nih.gov/" + str(i) + "/") for i in range(100, 105)]
        sources += [source("pmcid:pmc200", "https://pmc.ncbi.nlm.nih.gov/articles/PMC200/"),
                    source("pmcid:pmc201", "https://pmc.ncbi.nlm.nih.gov/articles/PMC201/"),
                    source(None, "https://example.org/source")]
        inventory = {"schema": 1, "sources": sources, "uncited_claims": [],
                     "known_notices": [{"affected": sources[0]["url"], "notices": [sources[1]["url"]],
                                        "kind": "correction", "path": "/retractions#example"}],
                     "structures": [{"pdb": pdb, "revision": "1.2", "path": "/structures#" + pdb.lower()}
                                    for pdb in ("7KI0", "7KI1", "7KI2")]}
        def fetch(url):
            if "idconv" in url:
                self.assertEqual(set(parse_qs(urlparse(url).query)["ids"][0].split(",")), {"PMC200", "PMC201"})
                return json.dumps({"status": "ok", "records": [{"pmcid": "PMC200", "pmid": 100}]}).encode()
            if "efetch" in url:
                return ("<PubmedArticleSet>" + article(100, notice("ErratumIn", 101) + notice("ErratumIn", 105)) +
                        article(101, notice("ErratumFor", 100)) + article(103, notice("ExpressionOfConcernIn")) +
                        article(104, publication_type="Retracted Publication") + "</PubmedArticleSet>").encode()
            pdb = url.rsplit("/", 1)[-1]
            if pdb == "7KI2":
                raise OSError("unavailable")
            return json.dumps({"rcsb_id": pdb, "rcsb_accession_info":
                              {"status_code": "REL", "major_revision": 1, "minor_revision": 2 if pdb == "7KI0" else 3}}).encode()
        report = summarize(inventory, fetch)
        rows = {r["id"]: r for r in report["rows"]}
        self.assertEqual(rows["100"]["status"], "review")
        self.assertEqual(len(rows["100"]["sources"]), 2)
        self.assertEqual(rows["100"]["notices"][0]["registered_at"], ["/retractions#example"])
        self.assertEqual(rows["100"]["notices"][1]["registered_at"], [])
        self.assertEqual(rows["101"]["status"], "no_signal")
        self.assertEqual(rows["102"]["status"], "unavailable")
        self.assertEqual(rows["103"]["status"], "review")
        self.assertEqual(rows["104"]["status"], "review")
        self.assertEqual(rows["pmcid:pmc201"]["status"], "unavailable")
        self.assertEqual(rows["7KI0"]["status"], "no_signal")
        self.assertEqual(rows["7KI1"]["status"], "review")
        self.assertEqual(rows["7KI2"]["status"], "unavailable")
        self.assertEqual(report["out_of_scope_urls"], 1)
        self.assertIn("PMID 105", markdown(report))
        self.assertIn("/peptides/example#claim-example", markdown(report))
        self.assertNotIn("PMID 101", markdown(report))

    def test_invalid_and_partial_responses(self):
        with self.assertRaises(ValueError):
            parse_pmc(b'{"status":"error"}', ["pmc1"])
        with self.assertRaises(ValueError):
            parse_pmc(b'{"status":"ok","records":[{"pmcid":"PMC1","pmid":1},{"pmcid":"PMC1","pmid":2}]}', ["pmc1"])
        with self.assertRaises(ValueError):
            parse_pubmed(b"<Error/>", ["1"])
        self.assertEqual(parse_pubmed(b"<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>1</PMID></MedlineCitation></PubmedArticle></PubmedArticleSet>", ["1"]), {})
        with self.assertRaises(ValueError):
            parse_structure(b'{"rcsb_id":"7KI0","rcsb_accession_info":{"status_code":"REL","major_revision":1,"minor_revision":2}}', {"pdb":"7KI1"})

    def test_registered_notice_is_documented_only_when_exact(self):
        a, b = source("pmid:1", "https://pubmed.ncbi.nlm.nih.gov/1/"), source("pmid:2", "https://pubmed.ncbi.nlm.nih.gov/2/")
        inventory = {"schema":1, "sources":[a,b], "uncited_claims":[], "structures":[],
                     "known_notices":[{"affected":a["url"],"notices":[b["url"]],"kind":"retraction","path":"/retractions#one"}]}
        def fetch(_):
            return ("<PubmedArticleSet>" + article(1, notice("RetractionIn", 2)) + article(2, notice("RetractionOf", 1)) + "</PubmedArticleSet>").encode()
        self.assertEqual(summarize(inventory, fetch)["counts"], {"documented":1,"no_signal":1})
        inventory["known_notices"][0]["kind"] = "correction"
        self.assertEqual(summarize(inventory, fetch)["counts"], {"review":1,"no_signal":1})


if __name__ == "__main__":
    unittest.main()
