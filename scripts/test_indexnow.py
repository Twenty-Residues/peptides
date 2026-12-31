import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import indexnow as app


class IndexNowTest(unittest.TestCase):
    @patch.object(app, "urlopen")
    def test_deploys(self, post):
        pages = {"": "home", "/old": "old"}
        build = "one"

        def get(url):
            if url.endswith(".txt"):
                return app.KEY.encode()
            if url.endswith(".xml"):
                entries = "".join(f"<url><loc>{app.ROOT}{p}</loc></url>" for p in pages)
                return f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>'.encode()
            return f"<body>{pages[url[len(app.ROOT):]]}<script>{build}</script></body>".encode()

        with tempfile.TemporaryDirectory() as tmp, patch.object(app, "get", get), patch.object(
            app, "STATE", Path(tmp) / "state"
        ):
            app.run()
            build = "two"
            app.run()
            post.assert_not_called()
            before = app.STATE.read_bytes()
            pages.clear()
            pages.update({"": "edited", "/new": "new"})
            post.side_effect = TimeoutError()
            with self.assertRaises(TimeoutError):
                app.run()
            self.assertEqual(before, app.STATE.read_bytes())
            post.side_effect = None
            post.return_value.__enter__.return_value.status = 202
            app.run()
            self.assertEqual(json.loads(post.call_args.args[0].data)["urlList"],
                             [app.ROOT, app.ROOT + "/new", app.ROOT + "/old"])
            app.run()
            self.assertEqual(post.call_count, 2)
            with self.assertRaises(ValueError):
                app.validate("https://peptides.info.example.org/")


if __name__ == "__main__":
    unittest.main()
