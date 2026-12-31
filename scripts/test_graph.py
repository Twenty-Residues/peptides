import io
import unittest
from contextlib import redirect_stdout, redirect_stderr
from check_graph import check_cids, audit, Page, blocked_header, check_robots


class GraphTests(unittest.TestCase):
    def check(self, links, omit=None, canonicals=None, ids=None, noindex=(), **extra):
        inventory = dict(origin="https://example.org", compounds=[], pairs=[], news=[], **extra)
        html = {path: "".join(f'<a href="{h}">link</a>' for h in targets)
                for path, targets in links.items()}
        for path in html:
            for target in (ids or {}).get(path, []):
                html[path] += f'<section id="{target}"></section>'
            if path in noindex:
                html[path] += '<meta name="robots" content="noindex">'
            default = ["https://example.org" + path.rstrip("/")]
            for url in (canonicals or {}).get(path, default):
                html[path] += f'<link rel="canonical" href="{url}">'
        locs = "".join(f'<url><loc>https://example.org{p.rstrip("/")}</loc></url>'
                       for p in links if p != omit)
        html["/sitemap.xml"] = "<urlset>" + locs + "</urlset>"
        errors = io.StringIO()
        with redirect_stdout(io.StringIO()), redirect_stderr(errors):
            ok = audit(html.__getitem__, inventory, links)
        self.assertEqual(ok, not errors.getvalue())
        return errors.getvalue()

    def test_chemical_form_identity(self):
        url = "https://pubchem.ncbi.nlm.nih.gov/compound/56843331"
        doc = Page(f'<a href="{url}">PubChem</a>')
        issues = []
        check_cids(doc, "/peptides/semaglutide", issues)
        self.assertTrue(issues)
        identifier = dict(propertyID="PubChem CID", value="56843331", url=url, name="Lipidated GLP-1 analog")
        doc.nodes = [{"@type": "MedicalWebPage", "about": [{"identifier": identifier}]}]
        issues.clear()
        check_cids(doc, "/peptides/semaglutide", issues)
        self.assertEqual(issues, [])
        identifier["value"] = "1"
        check_cids(doc, "/peptides/semaglutide", issues)
        self.assertTrue(issues)

    def test_bing_indexability(self):
        self.assertIn("excludes Bing", self.check({"/": []}, noindex=["/"]))
        self.assertTrue(Page('<meta name="Bingbot" content="NoIndex,follow">').bing_noindex)
        self.assertTrue(blocked_header(["bingbot: none"]))
        self.assertFalse(blocked_header(["googlebot: noindex", "index, follow"]))
        issues = []
        check_robots("User-agent: Bingbot\nDisallow: /a\nSitemap: https://example.org/sitemap.xml",
                     "https://example.org", ["https://example.org/a", "https://example.org/b"], issues)
        self.assertEqual(issues, ["Bingbot blocked by robots.txt: https://example.org/a"])

    def test_static_pages_require_one_self_canonical(self):
        links = {"/": ["/about"], "/about": []}
        self.assertEqual(self.check(links), "")
        about = "https://example.org/about"
        for urls in ([], [about, about], ["https://example.org"], [about + "?ref=home"]):
            with self.subTest(urls=urls):
                errors = self.check(links, canonicals={"/about": urls})
                self.assertIn("/about incorrect canonical", errors)
        self.assertIn("/ incorrect canonical", self.check(links, canonicals={"/": [about]}))

    def test_category_canonical_points_to_unfiltered_catalog(self):
        path = "/peptides?category=metabolic"
        origin = "https://example.org"
        for target in ("/peptides", path, ""):
            with self.subTest(target=target):
                issues = []
                Page(f'<link rel="canonical" href="{origin}{target}">').check_canonical(origin, path, issues)
                self.assertEqual(len(issues), 0 if target == "/peptides" else 1)

    def test_depth_boundary_and_shortcuts(self):
        links = {"/": ["/a"], "/a": ["/b"], "/b": ["/c"], "/c": ["/d"], "/d": []}
        self.assertEqual(self.check(links), "")
        links.update({"/d": ["/e"], "/e": []})
        self.assertIn("/e requires 5 clicks", self.check(links))
        links["/"].append("/d#details")
        self.assertEqual(self.check(links, ids={"/d": ["details"]}), "")

    def test_missing_citation_and_section_targets(self):
        links = {"/": ["/paper#ref-3"], "/paper": ["#summary"]}
        errors = self.check(links, ids={"/": ["ref-3"], "/paper": ["ref-2"]})
        self.assertIn("/ links to missing anchor /paper#ref-3", errors)
        self.assertIn("/paper links to missing anchor #summary", errors)

    def test_ambiguous_citation_target(self):
        errors = self.check({"/": ["#ref-1"]}, ids={"/": ["ref-1", "ref-1"]})
        self.assertIn("/ links to duplicate anchor #ref-1", errors)

    def test_fragment_resolution_uses_the_destination_document(self):
        links = {"/": ["https://example.org/paper#ref%2D3", "https://external.org/#other"],
                 "/paper": ["#summary", "#top", "#:~:text=trial"]}
        self.assertEqual(self.check(links, ids={"/paper": ["ref-3", "summary"]}), "")

    def test_isolated_cycles_and_missing_sitemap_rows(self):
        errors = self.check({"/": ["/missing"], "/a": ["/b"], "/b": ["/a"]}, omit="/a")
        self.assertIn("Sitemap differs", errors)
        self.assertIn("unexpected page /missing", errors)
        self.assertIn("Unreachable from home /a", errors)
        self.assertIn("Unreachable from home /b", errors)

    def test_empty_price_page_is_unlisted(self):
        links = {"/": [], "/prices": ["/"]}
        empty = dict(omit="/prices", prices=False)
        self.assertEqual(self.check(links, noindex=["/prices"], **empty), "")
        self.assertIn("/prices is unlisted but indexable", self.check(links, **empty))
        self.assertIn("Sitemap differs", self.check(links, noindex=["/prices"], prices=False))
        linked = {"/": ["/prices"], "/prices": []}
        self.assertIn("unexpected page /prices", self.check(linked, noindex=["/prices"], **empty))
        # Without the empty-ranges flag the page is still an orphan.
        self.assertIn("Unreachable from home /prices", self.check(links))

    def test_sections_link_their_records_and_hide_drafts(self):
        crumb = lambda path, name: ('<nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-current="page"></span></nav>'
            '<script type="application/ld+json">{"@type":"BreadcrumbList","itemListElement":['
            '{"position":1,"item":"https://example.org"},{"position":2,"item":"https://example.org/s"}]}</script>')
        def run(home, page, robots="", listed=True, **extra):
            html = {"/": f'{home}<link rel="canonical" href="https://example.org">',
                    "/s": f'{page}{robots}<link rel="canonical" href="https://example.org/s">',
                    "/sitemap.xml": "<urlset><url><loc>https://example.org</loc></url>"
                                    + ("<url><loc>https://example.org/s</loc></url>" if listed else "") + "</urlset>"}
            def get(path):
                if path not in html:
                    raise RuntimeError(f"{path} returned HTTP 404")
                return html[path]
            inventory = dict(origin="https://example.org", compounds=[], pairs=[], news=[],
                             sections=[dict(path="/s", live=listed, entries=[], compounds=[])], **extra)
            errors = io.StringIO()
            with redirect_stdout(io.StringIO()), redirect_stderr(errors):
                audit(get, inventory, ["/", "/s"])
            return errors.getvalue()
        link, trail = '<a href="/s">S</a>', crumb("/s", "S")
        noindex = '<meta name="robots" content="noindex, follow">'
        self.assertEqual(run(link, trail, drafts=["/s/draft"]), "")
        self.assertIn("/s missing visible breadcrumb", run(link, ""))
        self.assertIn("Unreachable from home /s", run("", trail))
        self.assertIn("/s is a draft but is served", run(link, trail, drafts=["/s"]))
        self.assertEqual(run("", "", noindex, listed=False), "")
        self.assertIn("unlisted but indexable", run("", "", listed=False))
        self.assertIn("unexpected page /s", run(link, "", noindex, listed=False))

    def test_monograph_page_data_measures_only_the_emitted_utf8_payload(self):
        payload = '{"title":"β peptide"}'
        doc = Page('<script>unrelated JS</script><script id="__NEXT_DATA__" type="application/json">' +
                   payload + '</script><p>other text</p>')
        self.assertEqual(doc.next_data_bytes, len(payload.encode("utf-8")))

    def test_only_real_links_in_the_right_section_count(self):
        doc = Page('''<main><script>const html = '<a href="/fake">';</script>
          <section id="related"><a href="/a">A</a></section><a href="/b">B</a></main>
          <footer><a href="/c">C</a></footer>''')
        self.assertEqual(doc.related, {"/a"})
        self.assertEqual(doc.main, {"/a", "/b"})
        self.assertEqual(doc.links, {"/a", "/b", "/c"})


if __name__ == "__main__":
    unittest.main()
