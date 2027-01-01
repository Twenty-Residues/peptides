import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError, URLError

import indexnow as app


class IndexNowTest(unittest.TestCase):
    @patch.object(app.time, "sleep")
    @patch.object(app, "urlopen")
    def test_get_retries_temporary_failures(self, urlopen, sleep):
        page = MagicMock()
        page.__enter__.return_value.status = 200
        page.__enter__.return_value.url = app.ROOT
        page.__enter__.return_value.read.return_value = b"ok"

        def http_error(code):
            return HTTPError(app.ROOT, code, "error", {}, None)

        urlopen.side_effect = [URLError(TimeoutError("timed out")), http_error(503), page]
        self.assertEqual(app.get(app.ROOT), b"ok")
        self.assertEqual([call.args[0] for call in sleep.call_args_list], list(app.RETRY_DELAYS))

        urlopen.reset_mock()
        urlopen.side_effect = TimeoutError()
        with self.assertRaises(TimeoutError):
            app.get(app.ROOT)
        self.assertEqual(urlopen.call_count, len(app.RETRY_DELAYS) + 1)

        urlopen.reset_mock()
        urlopen.side_effect = http_error(404)
        with self.assertRaises(HTTPError):
            app.get(app.ROOT)
        urlopen.assert_called_once()

        urlopen.reset_mock()
        urlopen.side_effect = [page]
        page.__enter__.return_value.url = app.ROOT + "/moved"
        with self.assertRaises(ValueError):
            app.get(app.ROOT)
        urlopen.assert_called_once()

    def test_footer_year_is_ignored(self):
        def digest(body):
            with patch.object(app, "get", lambda url: f"<body>{body}</body>".encode()):
                return app.fingerprint(app.ROOT)["html"]

        footer = "<p>GH</p><span>© <!-- -->{}<!-- --> <!-- -->Twenty Residues</span>"
        self.assertEqual(digest(footer.format(2027)), digest(footer.format(2028)))
        self.assertEqual(digest(footer.format(2027)),
                         app.hashlib.sha256("GH © 2027 Twenty Residues".encode()).hexdigest())
        self.assertNotEqual(digest("Trial 2027"), digest("Trial 2028"))
        self.assertNotEqual(digest("© 2027 Publisher"), digest("© 2028 Publisher"))

    @patch.object(app, "urlopen")
    def test_structured_only_and_migration(self, post):
        ld = '{"name":"GH","id":1}'

        def get(url):
            if url.endswith(".txt"):
                return app.KEY.encode()
            if url.endswith(".xml"):
                return f"<urlset><url><loc>{app.ROOT}</loc></url></urlset>".encode()
            return f'<body>GH<script type="application/ld+json">{ld}</script></body>'.encode()

        with tempfile.TemporaryDirectory() as tmp, patch.object(app, "get", get), patch.object(
            app, "STATE", Path(tmp) / "state"
        ):
            app.STATE.write_text(json.dumps({app.ROOT: app.fingerprint(app.ROOT)["html"]}))
            app.run()
            ld = '{ "id": 1, "name": "GH" }'
            app.run()
            post.assert_not_called()
            before = app.STATE.read_bytes()
            ld = "{"
            with self.assertRaises(ValueError):
                app.run()
            self.assertEqual(before, app.STATE.read_bytes())
            ld = '{"id":2,"name":"GH"}'
            response = post.return_value.__enter__.return_value
            response.url = "https://api.indexnow.org/indexnow"
            response.status = 200
            app.run()
            app.run()
            post.assert_called_once()
            self.assertEqual(json.loads(post.call_args.args[0].data)["urlList"], [app.ROOT])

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
            with self.assertRaises(FileNotFoundError):
                app.run()
            for bad in [{}, {app.ROOT: "broken"}]:
                app.STATE.write_text(json.dumps(bad))
                with self.assertRaises(ValueError):
                    app.run()
            app.STATE.write_text(json.dumps({app.ROOT + p: app.fingerprint(app.ROOT + p) for p in pages}))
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
            response = post.return_value.__enter__.return_value
            response.url = "https://api.indexnow.org/indexnow"
            response.status = 429
            with self.assertRaises(RuntimeError):
                app.run()
            self.assertEqual(before, app.STATE.read_bytes())
            response.status = 202
            app.run()
            self.assertEqual(json.loads(post.call_args.args[0].data)["urlList"],
                             [app.ROOT, app.ROOT + "/new", app.ROOT + "/old"])
            app.run()
            self.assertEqual(post.call_count, 3)
            pages[""] = "revised"
            response.status = 200
            app.run()
            self.assertEqual(json.loads(post.call_args.args[0].data)["urlList"], [app.ROOT])
            app.run()
            self.assertEqual(post.call_count, 4)
            with self.assertRaises(ValueError):
                app.validate("https://peptides.info.example.org/")


if __name__ == "__main__":
    unittest.main()
