"""Run after production deploys. Require the persistent snapshot from indexnow-state."""
from collections import Counter
import hashlib
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from http.client import HTTPException
from pathlib import Path
from urllib.error import URLError
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from xml.etree import ElementTree

HOST = "peptides.info"
ROOT = "https://" + HOST
KEY = "9297914921b6e5e750a8add33fe81e56"
STATE = Path(".indexnow.json")
RETRY_DELAYS = (2, 5)


def get(url):
    # Retry a stalled production read once. Never replay the notification POST.
    try:
        return read_url(url)
    except (TimeoutError, URLError) as error:
        if isinstance(error, URLError) and not isinstance(error.reason, TimeoutError):
            raise
        print(f"Read timed out for {url}, retrying once")
        return read_url(url)


def read_url(url):
def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "Peptides.info IndexNow monitor"}), timeout=25) as response:
        if response.status != 200 or response.url.rstrip("/") != url.rstrip("/"):
            raise ValueError(f"Unexpected response for {url}")
        return response.read()


def get(url):
    """Read a page, retrying temporary failures. The IndexNow POST is never retried."""
    for delay in RETRY_DELAYS:
        try:
            return fetch(url)
        except (OSError, HTTPException) as error:
            if isinstance(error, HTTPError) and error.code != 429 and error.code < 500:
                raise
            print(f"Retrying {url} in {delay}s: {error!r}")
        time.sleep(delay)
    return fetch(url)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.ld = None
        self.nodes = []
        self.active = self.ignore = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("title", "body"):
            self.active = True
        if tag in ("script", "style"):
            self.ignore = True
            if tag == "script" and (attrs.get("type") or "").split(";")[0].strip().lower() == "application/ld+json":
                self.ld = ""
        if tag == "meta" and attrs.get("name") == "description":
            self.parts.append(attrs.get("content", ""))
        if self.active and tag in ("a", "img"):
            self.parts.append(attrs.get("href") or attrs.get("alt") or "")

    def handle_endtag(self, tag):
        if tag in ("title", "body"):
            self.active = False
        if tag in ("script", "style"):
            self.ignore = False
            if tag == "script" and self.ld is not None:
                self.nodes.append(json.dumps(json.loads(self.ld), sort_keys=True, separators=(",", ":")))
                self.ld = None

    def handle_data(self, data):
        if self.ld is not None:
            self.ld += data
        if self.active and not self.ignore:
            self.parts.append(data)


def fingerprint(url):
    page = Page()
    page.feed(get(url).decode())
    page.close()
    content = " ".join(" ".join(page.parts).split())
    if not content:
        raise ValueError(url)
    if page.ld is not None:
        raise ValueError(f"Unclosed JSON-LD in {url}")
    return {"html": hashlib.sha256(content.encode()).hexdigest(),
            "jsonld": hashlib.sha256("\n".join(sorted(page.nodes)).encode()).hexdigest()}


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
        values = [digest] if isinstance(digest, str) else (
            digest.values() if isinstance(digest, dict) and set(digest) == {"html", "jsonld"} else [])
        if not values or not all(isinstance(v, str) and re.fullmatch("[0-9a-f]{64}", v) for v in values):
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
    changed = []
    counts = Counter()
    seeded = 0
    for url in sorted(previous.keys() | current.keys()):
        old, new = previous.get(url), current.get(url)
        if old is None:
            reason = "added"
        elif new is None:
            reason = "removed"
        else:
            # Compare legacy HTML normally while learning the first structured baseline.
            if isinstance(old, str):
                old = {"html": old, "jsonld": new["jsonld"]}
                seeded += 1
            reason = "+".join(k for k in ("html", "jsonld") if old[k] != new[k])
            if not reason:
                continue
        changed.append(validate(url))
        path = urlsplit(url).path.strip("/")
        family = "dosage" if path.endswith("/dosage") else path.split("/")[0] or "home"
        counts[family, reason] += 1
        print("Change", reason, url)
    print(f"JSON-LD baselines initialized: {seeded}")
    for (family, reason), total in sorted(counts.items()):
        print(f"Breakdown: {family} / {reason} / {total}")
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

    else:
        print("No changed URLs. No IndexNow request sent.")
    if changed or seeded:
        STATE.write_text(json.dumps(current, indent=2, sort_keys=True) + "\n")


if __name__ == "__main__":
    run()
