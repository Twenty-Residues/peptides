"""Run after production deploys. Require the persistent snapshot from indexnow-state."""
import hashlib
import json
import re
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from xml.etree import ElementTree

HOST = "peptides.info"
ROOT = "https://" + HOST
KEY = "9297914921b6e5e750a8add33fe81e56"
STATE = Path(".indexnow.json")


def get(url):
    with urlopen(Request(url, headers={"User-Agent": "Peptides.info IndexNow monitor"}), timeout=25) as response:
        if response.status != 200 or response.url.rstrip("/") != url.rstrip("/"):
            raise ValueError(f"Unexpected response for {url}")
        return response.read()


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.active = self.ignore = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("title", "body"):
            self.active = True
        if tag in ("script", "style"):
            self.ignore = True
        if tag == "meta" and attrs.get("name") == "description":
            self.parts.append(attrs.get("content", ""))
        if self.active and tag in ("a", "img"):
            self.parts.append(attrs.get("href") or attrs.get("alt") or "")

    def handle_endtag(self, tag):
        if tag in ("title", "body"):
            self.active = False
        if tag in ("script", "style"):
            self.ignore = False

    def handle_data(self, data):
        if self.active and not self.ignore:
            self.parts.append(data)


def fingerprint(url):
    page = Page()
    page.feed(get(url).decode())
    page.close()
    content = " ".join(" ".join(page.parts).split())
    if not content:
        raise ValueError(url)
    return hashlib.sha256(content.encode()).hexdigest()


def validate(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != HOST or parsed.query or parsed.fragment:
        raise ValueError(url)
    return url


def read_state():
    previous = json.loads(STATE.read_text())
    if not isinstance(previous, dict) or ROOT not in previous:
        raise ValueError("Missing IndexNow baseline root")
    for url, digest in previous.items():
        validate(url)
        if not re.fullmatch("[0-9a-f]{64}", digest):
            raise ValueError(f"Invalid fingerprint: {url}")
    return previous


def run():
    previous = read_state()
    print(f"Restored {len(previous)} IndexNow fingerprints")
    if get(f"{ROOT}/{KEY}.txt").decode().strip() != KEY:
        raise ValueError("IndexNow key unavailable")
    xml = get(ROOT + "/sitemap.xml")
    urls = [validate(node.text) for node in ElementTree.fromstring(xml).findall("{*}url/{*}loc")]
    if ROOT not in urls or len(set(urls)) != len(urls):
        raise ValueError("Incomplete or duplicate sitemap")
    with ThreadPoolExecutor(4) as pool:
        current = dict(zip(urls, pool.map(fingerprint, urls), strict=True))
    if get(ROOT + "/sitemap.xml") != xml:
        raise RuntimeError("Sitemap changed during scan")
    changed = sorted(validate(u) for u in previous.keys() | current.keys()
                     if previous.get(u) != current.get(u))
    print(f"Scanned {len(current)} pages. {len(changed)} changes.")
    if changed:
        payload = json.dumps(dict(host=HOST, key=KEY, urlList=changed)).encode()
        request = Request("https://api.indexnow.org/indexnow", data=payload,
                          headers={"Content-Type": "application/json; charset=utf-8"})
        with urlopen(request, timeout=30) as response:
            if response.url != request.full_url or response.status not in (200, 202):
                raise RuntimeError(response.status)
            outcome = "received" if response.status == 200 else "received, key validation pending"
            print(f"IndexNow HTTP {response.status} ({outcome}), {len(changed)} URLs", changed)
        STATE.write_text(json.dumps(current, indent=2, sort_keys=True) + "\n")
    else:
        print("No changed URLs. No IndexNow request sent.")


if __name__ == "__main__":
    run()
