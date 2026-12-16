import io
import unittest
from contextlib import redirect_stdout, redirect_stderr
from check_graph import audit, Page


class GraphTests(unittest.TestCase):
    def check(self, links, omit=None):
        inventory = dict(origin="https://example.org", compounds=[], pairs=[], news=[])
        html = {path: "".join(f'<a href="{h}">link</a>' for h in targets)
                for path, targets in links.items()}
        locs = "".join(f'<url><loc>https://example.org{p.rstrip("/")}</loc></url>'
                       for p in links if p != omit)
        html["/sitemap.xml"] = "<urlset>" + locs + "</urlset>"
        errors = io.StringIO()
        with redirect_stdout(io.StringIO()), redirect_stderr(errors):
            ok = audit(html.__getitem__, inventory, links)
        self.assertEqual(ok, not errors.getvalue())
        return errors.getvalue()

    def test_depth_boundary_and_shortcuts(self):
        links = {"/": ["/a"], "/a": ["/b"], "/b": ["/c"], "/c": ["/d"], "/d": []}
        self.assertEqual(self.check(links), "")
        links.update({"/d": ["/e"], "/e": []})
        self.assertIn("/e requires 5 clicks", self.check(links))
        links["/"].append("/d#details")
        self.assertEqual(self.check(links), "")

    def test_isolated_cycles_and_missing_sitemap_rows(self):
        errors = self.check({"/": ["/missing"], "/a": ["/b"], "/b": ["/a"]}, omit="/a")
        self.assertIn("Sitemap differs", errors)
        self.assertIn("unexpected page /missing", errors)
        self.assertIn("Unreachable from home /a", errors)
        self.assertIn("Unreachable from home /b", errors)

    def test_only_real_links_in_the_right_section_count(self):
        doc = Page('''<main><script>const html = '<a href="/fake">';</script>
          <section id="related"><a href="/a">A</a></section><a href="/b">B</a></main>
          <footer><a href="/c">C</a></footer>''')
        self.assertEqual(doc.related, {"/a"})
        self.assertEqual(doc.main, {"/a", "/b"})
        self.assertEqual(doc.links, {"/a", "/b", "/c"})


if __name__ == "__main__":
    unittest.main()
