"""Audit the production HTML without browser scripts or external requests."""
from collections import Counter, deque
from contextlib import contextmanager
from html.parser import HTMLParser
from http.client import HTTPConnection
import json
import re
from urllib.robotparser import RobotFileParser
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


def blocks_index(value):
    return bool(re.search(r"(?:^|[\s,])(noindex|none)(?=$|[\s,])", value, re.I))


def blocked_header(values):
    for value in values:
        agent = ""
        for directive in value.lower().split(","):
            if ":" in directive:
                agent, directive = directive.split(":", 1)
            if agent.strip() in ("", "*", "bingbot") and blocks_index(directive):
                return True
    return False


def check_robots(text, origin, urls, issues):
    rules = RobotFileParser()
    rules.parse(text.splitlines())
    if origin + "/sitemap.xml" not in (rules.site_maps() or []):
        issues.append("Missing robots.txt sitemap declaration")
    for url in urls:
        if not rules.can_fetch("bingbot", url):
            issues.append(f"Bingbot blocked by robots.txt: {url}")


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links, self.main, self.related, self.trail = set(), set(), set(), []
        self.ids, self.canonicals, self.breadcrumbs = Counter(), [], []
        self.named_anchors = Counter()
        self.in_main = self.in_trail = self.current = False
        self.sections = []
        self.nodes = []
        self.ld = None
        self.in_next_data = False
        self.next_data_bytes = 0
        self.noindex = False
        self.bing_noindex = False
        self.feed(html)
        self.close()

    def check_canonical(self, origin, path, issues):
        # Category filters are views of the catalog, not separate sitemap pages.
        route = urlsplit(path).path
        expected = origin if route == "/" else origin + route
        if self.canonicals != [expected]:
            issues.append(f"{path} incorrect canonical: expected {expected}, found {self.canonicals}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids[a["id"]] += 1
        if tag == "a" and a.get("name"):
            self.named_anchors[a["name"]] += 1
        if tag == "main":
            self.in_main = True
        if tag == "section":
            self.sections.append(a.get("id"))
        if tag == "nav":
            self.in_trail = a.get("aria-label") == "Breadcrumb"
        if self.in_trail and a.get("aria-current") == "page":
            self.current = True
        if tag == "link" and a.get("rel") == "canonical":
            self.canonicals.append(a.get("href"))
        if tag == "meta" and blocks_index(a.get("content") or ""):
            name = (a.get("name") or "").lower()
            self.noindex |= name == "robots"
            self.bing_noindex |= name == "bingbot"
        if tag == "script" and a.get("type") == "application/ld+json":
            self.ld = ""
        if tag == "script" and a.get("id") == "__NEXT_DATA__":
            self.in_next_data = True
        if tag == "a" and a.get("href"):
            href = a["href"]
            self.links.add(href)
            if self.in_main:
                self.main.add(href)
            if "related" in self.sections:
                self.related.add(href)
            if self.in_trail:
                self.trail.append(href)

    def handle_data(self, data):
        if self.ld is not None:
            self.ld += data
        if self.in_next_data:
            self.next_data_bytes += len(data.encode("utf-8"))

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        if tag == "nav":
            self.in_trail = False
        if tag == "section":
            self.sections.pop()
        if tag == "script":
            self.in_next_data = False
        if tag == "script" and self.ld is not None:
            data = json.loads(self.ld)
            nodes = data if isinstance(data, list) else data.get("@graph", [data])
            self.nodes.extend(nodes)
            self.breadcrumbs.extend(n["itemListElement"] for n in nodes if n.get("@type") == "BreadcrumbList")
            self.ld = None


def check_cids(doc, path, issues):
    prefix = "https://pubchem.ncbi.nlm.nih.gov/compound/"
    visible = {url for url in doc.links if url.startswith(prefix) and url[len(prefix):].isdigit()}
    declared = []
    for node in doc.nodes:
        if node.get("@type") != "MedicalWebPage":
            continue
        for subject in node.get("about", []):
            value = subject.get("identifier", {})
            if value.get("propertyID") == "PubChem CID":
                url = prefix + value["value"]
                if value.get("url") != url or not value.get("name"):
                    issues.append(f"Invalid chemical form identifier: {path}")
                declared.append(url)
    if Counter(declared) != Counter(visible):
        issues.append(f"PubChem identity mismatch: {path}")


def check_complex(doc, docs, origin, row, issues):
    anchor = row["url"]
    receptor = origin + "/receptors/" + row["target"] + "#protein"
    peptide = origin + "/peptides/" + row["peptide"] + "#substance"
    parts = [part for n in doc.nodes if n.get("@type") == "CollectionPage"
             for part in n.get("hasPart", []) if part.get("@id") == anchor]
    if len(parts) != 1:
        issues.append(f"Expected one structured record: {anchor}")
        return
    part = parts[0]
    subjects = {s["@id"]: s for s in part["about"]}
    paper = row["sources"]["paper"]["href"]
    pdb = part["identifier"]
    if (set(subjects) != {peptide, receptor} or
            subjects[receptor]["identifier"]["value"] != row["accession"] or
            pdb["propertyID"] != "PDB" or pdb["value"] != row["pdb"] or
            pdb["url"] != row["sources"]["pdb"]["href"] or
            [(c["url"], c["identifier"]["propertyID"], c["identifier"]["value"])
             for c in part["citation"]] != [(paper, "PMID", paper.rstrip("/").split("/")[-1])]):
        issues.append(f"Structure source mismatch: {anchor}")
    for subject in (peptide, receptor):
        page = docs[urlsplit(subject).path]
        if not any(m.get("@id") == anchor for n in page.nodes for m in n.get("mentions", [])):
            issues.append(f"Missing structure mention: {subject} -> {anchor}")


def distances(graph):
    depth = {"/": 0}
    queue = deque(["/"])
    while queue:
        source = queue.popleft()
        for target in graph.get(source, ()):
            if target not in depth:
                depth[target] = depth[source] + 1
                queue.append(target)
    return depth


@contextmanager
def production():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    server = subprocess.Popen(["node_modules/.bin/next", "start", "-H", "127.0.0.1", "-p", str(port)])
    try:
        for _ in range(200):
            if server.poll() is not None:
                raise RuntimeError("Production server stopped")
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=1):
                    break
            except OSError:
                time.sleep(.1)
        else:
            raise RuntimeError("Production server did not start")
        # Use a fixed loopback connection. Never follow redirects from a page.

        def get(path):
            conn = HTTPConnection("127.0.0.1", port, timeout=20)
            try:
                conn.request("GET", path)
                response = conn.getresponse()
                if response.status != 200:
                    raise RuntimeError(f"{path} returned HTTP {response.status}")
                if blocked_header(response.headers.get_all("X-Robots-Tag", [])):
                    blocked.add(path)
                return response.read().decode()
            finally:
                conn.close()
        blocked = set()
        get.blocked = blocked
        # One-off print check on the local production build for the year-end review.
        import shutil
        import tempfile
        chrome = shutil.which("google-chrome") or shutil.which("chromium")
        text_tool = shutil.which("pdftotext")
        print("Print tools", chrome, text_tool)
        if chrome:
            with tempfile.TemporaryDirectory() as directory:
                for route in ["/guides/recombinant-human-growth-hormone","/the-body-keeps-time","/the-arithmetic-of-a-heart-attack","/the-missing-denominator","/before-you-know-the-ending","/the-peptide-century","/the-molecules-that-changed-their-minds","/the-hormones-we-forgot","/evolution-of-peptide-hormones","/museum-of-failed-peptides","/evidence-illusion"]:
                    pdf = Path(directory)/"feature.pdf"
                    pdf.unlink(missing_ok=True)
                    try:
                        result = subprocess.run([chrome, "--headless", "--disable-background-networking",
                            "--no-pdf-header-footer", "--user-data-dir="+directory+"/profile",
                            "--print-to-pdf="+str(pdf), f"http://127.0.0.1:{port}"+route],
                            timeout=20, capture_output=True)
                    except subprocess.TimeoutExpired:
                        print("Print timeout", route)
                        break
                    if not pdf.exists():
                        print("Print unavailable", result.stderr[-500:])
                        break
                    data = pdf.read_bytes()
                    count = data.count(b"/Type /Page\\n")
                    print("Print check",route,len(data),count)
                    if text_tool:
                        printed = subprocess.check_output([text_tool, str(pdf), "-"]).decode()
                        print("Print text",len(printed),"https://" in printed,"NEXT READ" in printed)
        yield get
    finally:
        server.terminate()
        server.wait(timeout=10)


def audit(get, inventory, static_pages):
    origin = inventory["origin"]
    compounds = inventory["compounds"]
    pages = set(static_pages)
    trails, required, categories = {}, {}, {}
    for p in compounds:
        slug = p["slug"]
        path, dose = "/peptides/" + slug, "/" + slug + "/dosage"
        trails[path] = ["/", "/peptides"]
        trails[dose] = ["/", "/peptides", path]
        required[path] = {dose}
        for name in p["categories"]:
            category = "/peptides?category=" + name
            categories.setdefault(category, set()).add(path)
            required[path].update([category, "/compare#" + name])
    if inventory.get("prices"):
        trails["/prices"] = ["/"]
        required["/"] = {"/prices"}
    for pair in inventory["pairs"]:
        path = "/compare/" + "-vs-".join(pair)
        trails[path] = ["/", "/compare"]
        required[path] = {"/peptides/" + slug for slug in pair}
        for member in required[path]:
            required[member].add(path)
    # A comparator has no page of its own, so only the peptide side is linked.
    for pair in inventory.get("comparators", []):
        path, member = pair["path"], "/peptides/" + pair["compound"]
        trails[path] = ["/", "/compare"]
        required[path] = {member}
        required[member].add(path)
    for slug in inventory["news"]:
        trails["/news/" + slug] = ["/", "/news"]
    # A page with no records is served but unlisted: /prices without ranges
    # (DATA_CONTRACT.md, 1C) and any editorial section without published records.
    # A sitemap row or an inbound link still fails below.
    unlisted = {"/prices"} & pages if inventory.get("prices") is False else set()
    for section in inventory.get("sections", []):
        path = section["path"]
        if not section["live"]:
            unlisted.add(path)
            continue
        trails[path] = ["/"]
        required[path] = {e["path"] for e in section["entries"]} | {"/peptides/" + c for c in section["compounds"]}
        for entry in section["entries"]:
            trails[entry["path"]] = ["/", path]
            required[entry["path"]] = {"/peptides/" + c for c in entry["compounds"]}
    if inventory.get("receptors"):
        required["/receptors"] = {d["path"] for d in inventory["receptors"]}
        for dossier in inventory["receptors"]:
            path = dossier["path"]
            trails[path] = ["/", "/receptors"]
            required[path] = {"/receptors"} | {"/peptides/" + c for c in dossier["compounds"]}
    pages.update(trails)
    issues = []
    for path in inventory.get("drafts", []):
        try:
            get(path)
            issues.append(f"{path} is a draft but is served")
        except RuntimeError as error:
            if "HTTP 404" not in str(error):
                issues.append(str(error))
    pages -= unlisted
    for path in sorted(unlisted):
        doc = Page(get(path))
        doc.check_canonical(origin, path, issues)
        if not doc.noindex:
            issues.append(f"{path} is unlisted but indexable")
    locs = [n.text for n in ElementTree.fromstring(get("/sitemap.xml")).findall(".//{*}loc")]
    expected = {origin + (path if path != "/" else "") for path in pages}
    if set(locs) != expected or len(locs) != len(expected):
        issues.append(f"Sitemap differs from inventory or contains duplicates {sorted(expected ^ set(locs))}")

    # Load each document once so links can target later pages in crawl order.
    docs = {path: Page(get(path)) for path in sorted(pages | categories.keys())}
    for path in sorted(pages):
        if docs[path].noindex or docs[path].bing_noindex or path in getattr(get, "blocked", ()):
            issues.append(f"{path} sitemap page excludes Bing from indexing")
    graph = {}
    anchors = 0
    for path, doc in docs.items():
        if path.startswith("/peptides/"):
            check_cids(doc, path, issues)
        graph[path] = set()
        for href in sorted(doc.links):
            target = urlsplit(urljoin(origin + path, href))
            if target.netloc != urlsplit(origin).netloc or target.scheme not in ("http", "https"):
                continue
            dest = target.path or "/"
            if dest in {"/data/claims.json", "/data/claims.csv", "/data/peptides.json",
                        "/data/news.json", "/data/claim-revisions.json", "/data/biological-atlas.json", "/data/receptors.json", "/data/receptor-structures.json", "/news/feed.xml"}:
                continue
            if dest == "/peptides" and target.query.startswith("category="):
                dest += "?" + target.query
            if dest not in docs:
                issues.append(f"{path} links to unexpected page {href}")
                continue
            # Text directives do not name elements. A preceding ID still must resolve.
            fragment = unquote(target.fragment.partition(":~:")[0])
            if fragment and fragment.lower() != "top":
                anchors += 1
                page = docs[dest]
                matches = page.ids[fragment] or page.named_anchors[fragment]
                if matches != 1:
                    problem = "missing" if not matches else "duplicate"
                    issues.append(f"{path} links to {problem} anchor {href}")
            if dest != path:
                graph[path].add(dest)
        missing = required.get(path, set()) - doc.main
        if missing:
            issues.append(f"{path} missing content links {sorted(missing)}")
        if path in categories and categories[path] != {h for h in doc.main if h.startswith("/peptides/")}:
            issues.append(f"{path} has incorrect category members")
        doc.check_canonical(origin, path, issues)
        if path in trails:
            if not doc.current or [h for h in doc.trail if "?" not in h] != trails[path]:
                issues.append(f"{path} missing visible breadcrumb trail")
            items = doc.breadcrumbs[0] if len(doc.breadcrumbs) == 1 else []
            actual = [(e.get("position"), e.get("item", "").rstrip("/")) for e in items]
            urls = [(origin + part).rstrip("/") for part in trails[path] + [path]]
            if actual != list(enumerate(urls, 1)):
                issues.append(f"{path} incorrect BreadcrumbList")
    if compounds:
        claims = json.loads(get("/data/claims.json"))["data"]
        exported = Counter()
        for row in claims:
            dest = "/peptides/" + row["peptide"]
            fragment = "claim-" + row["claim_id"]
            exported[dest, fragment] += 1
            if (row["claim_url"] != origin + dest + "#" + fragment or
                    dest not in docs or docs[dest].ids[fragment] != 1 or
                    "#" + fragment not in docs[dest].links):
                issues.append(f"Invalid exported claim anchor {row['claim_url']}")
        rendered = Counter((path, fragment) for path, doc in docs.items()
                           if path.startswith("/peptides/")
                           for fragment in doc.ids if fragment.startswith("claim-"))
        if exported != rendered:
            issues.append("Claim export and rendered anchors differ")
        print(f"{len(claims)} exported claim permalinks checked against production HTML")
        atlas = json.loads(get("/data/biological-atlas.json"))["data"]
        atlas_doc = docs.get("/atlas")
        if Counter(row["slug"] for row in atlas) != Counter(p["slug"] for p in compounds):
            issues.append("Atlas export coverage differs from catalog")
        for row in atlas:
            slug = row["slug"]
            path = "/peptides/" + slug
            anchor = "/atlas#" + slug
            if (atlas_doc is None or atlas_doc.ids[slug] != 1 or
                    row["atlas_url"] != origin + anchor or
                    row["claim_url"] not in atlas_doc.links or
                    path + "#how-it-works" not in atlas_doc.links or
                    path not in docs or anchor not in docs[path].links or
                    exported[path, "claim-" + row["claim_id"]] != 1):
                issues.append(f"Invalid atlas record or reciprocal monograph link: {slug}")
        print(f"{len(atlas)} atlas records checked against production HTML")
        if inventory.get("receptors"):
            receptors = json.loads(get("/data/receptors.json"))["data"]
            expected_edges = Counter((d["path"], c) for d in inventory["receptors"] for c in d["compounds"])
            actual_edges = Counter()
            for row in receptors:
                path = "/receptors/" + row["slug"]
                doc = docs.get(path)
                if not doc or row["identity"]["href"] not in doc.links or row["url"] != origin + path:
                    issues.append(f"Invalid receptor identity: {path}")
                    continue
                proteins = [n["mainEntity"] for n in doc.nodes if n.get("@type") == "WebPage" and "mainEntity" in n]
                if (len(proteins) != 1 or proteins[0].get("@id") != row["url"] + "#protein" or
                        proteins[0].get("sameAs") != row["identity"]["href"] or
                        proteins[0]["identifier"]["value"] != row["accession"]):
                    issues.append(f"UniProt identity mismatch: {path}")
                for edge in row["ligands"]:
                    slug = edge["peptide"]
                    actual_edges[path, slug] += 1
                    member = "/peptides/" + slug
                    anchor = path + "#" + slug
                    if (doc.ids[slug] != 1 or edge["url"] != origin + anchor or
                            edge["source_record"]["href"] not in doc.links or edge["context_claim_url"] not in doc.links or
                            anchor not in docs["/receptors"].links or anchor not in atlas_doc.links or
                            anchor not in docs[member].links or "/atlas#" + slug not in doc.links or
                            exported[member, "claim-" + edge["context_claim_id"]] != 1):
                        issues.append(f"Invalid receptor relationship or reciprocal link: {anchor}")
            if expected_edges != actual_edges:
                issues.append("Receptor data differs from relationship inventory")
            print(f"{len(receptors)} receptor identities and {sum(actual_edges.values())} relationships checked against production HTML")
        if inventory.get("complexes"):
            complexes = json.loads(get("/data/receptor-structures.json"))["data"]
            expected = Counter((r["pdb"], r["target"], r["peptide"]) for r in inventory["complexes"])
            actual = Counter((r["pdb"], r["target"], r["peptide"]) for r in complexes)
            if expected != actual:
                issues.append("Structural data differs from deposited-complex inventory")
            doc = docs["/structures"]
            for r in complexes:
                check_complex(doc, docs, origin, r, issues)
                fragment = r["pdb"].lower()
                anchor = "/structures#" + fragment
                target = "/receptors/" + r["target"]
                member = "/peptides/" + r["peptide"]
                if (doc.ids[fragment] != 1 or r["url"] != origin + anchor or
                        "#" + fragment not in doc.links or
                        target + "#" + r["peptide"] not in doc.links or member not in doc.links or
                        anchor not in docs[target].links or anchor not in docs[member].links or
                        any(s["href"] not in doc.links for s in r["sources"].values())):
                    issues.append(f"Invalid structural record or reciprocal link: {anchor}")
            print(f"{len(complexes)} structural complexes checked against production HTML")
        if inventory.get("complexes") and inventory.get("receptors"):
            scientific = get("/data/scientific-search.json")
            payload = json.loads(scientific)
            expected_search = {origin + path + "#" + fragment for path, fragment in exported}
            expected_search.update(r["url"] for r in receptors)
            expected_search.update(e["url"] for r in receptors for e in r["ligands"])
            expected_search.update(r["url"] for r in complexes)
            entries = payload["entries"]
            if (payload["schema"] != 1 or len(scientific.encode("utf-8")) > 100_000 or
                    Counter(origin + e["href"] for e in entries) != Counter(expected_search)):
                issues.append("Scientific search coverage, schema or payload budget differs from published records")
            for e in entries:
                target = urlsplit(e["href"])
                if target.path not in docs or (target.fragment and docs[target.path].ids[target.fragment] != 1):
                    issues.append(f"Scientific search has unresolved destination {e['href']}")
            print(f"{len(entries)} scientific search destinations, {len(scientific.encode('utf-8'))} / 100000 bytes on demand")
        # Measure the emitted (escaped) UTF-8 payload, not the gzip size.
        sizes = {"/peptides/" + p["slug"]: docs["/peptides/" + p["slug"]].next_data_bytes for p in compounds}
        for path, size in sizes.items():
            if not 0 < size <= 128_000:
                issues.append(f"{path} invalid page data size: {size} bytes (budget 128000)")
        largest = max(sizes, key=sizes.get)
        print(f"Largest monograph page data: {largest} ({sizes[largest]} / 128000 bytes)")

    # Exercise shared URLs without adding query variants to the sitemap inventory.
    if categories:
        first_category = next(iter(categories))
        for query, baseline in [
            ("q=reta&q=sema", Page(get("/peptides?q=reta"))),
            (urlsplit(first_category).query + "&category=unknown", docs[first_category]),
            ("category=unknown", docs["/peptides"]),
        ]:
            path = "/peptides?" + query
            doc = Page(get(path))
            doc.check_canonical(origin, path, issues)
            if doc.main != baseline.main:
                issues.append(f"{path} has incorrect catalog results")

    for p in compounds:
        path = "/peptides/" + p["slug"]
        peers = {h for h in docs[path].related if h.startswith("/peptides/")}
        eligible = {"/peptides/" + slug for slug in p["eligible"]}
        if len(peers) < 3 or not peers <= eligible or not p["categories"]:
            issues.append(f"{path} needs a category and at least three relevant peers")
        for name in p["categories"]:
            if name not in docs["/compare"].ids:
                issues.append(f"Missing /compare#{name}")

    depth = distances(graph)
    orphans = sorted(graph.keys() - depth.keys())
    deep = sorted((p, depth[p]) for p in depth if depth[p] > 4)
    counts = Counter(depth[p] for p in pages & depth.keys())
    print(f"{len(pages)} content URLs, {len(categories)} category filters, {anchors} anchor links, {len(orphans)} orphans, "
          f"maximum depth {max(depth.values())}. Content counts by depth {dict(sorted(counts.items()))}")
    for path in orphans:
        issues.append(f"Unreachable from home {path}")
    for path, distance in deep:
        issues.append(f"{path} requires {distance} clicks")
    for issue in issues:
        print(issue, file=sys.stderr)
    return not issues


if __name__ == "__main__":
    inventory = json.loads(subprocess.check_output(["node_modules/.bin/tsx", "scripts/content-inventory.ts"]))
    # Ignore API routes, special pages and images. Dynamic templates are expanded above.
    static_pages = {"/" + "/".join(p.parent.relative_to("src/app").parts)
                    for p in Path("src/app").rglob("page.tsx") if "[" not in str(p)}
    static_pages.update("/" + p.relative_to("src/pages").with_suffix("").as_posix().removesuffix("/index")
                        for p in Path("src/pages").rglob("*.tsx")
                        if "[" not in str(p) and not p.name.startswith("_"))
    with production() as get:
        issues = []
        urls = [n.text for n in ElementTree.fromstring(get("/sitemap.xml")).findall(".//{*}loc")]
        check_robots(get("/robots.txt"), inventory["origin"], urls, issues)
        for issue in issues:
            print(issue, file=sys.stderr)
        sys.exit(0 if audit(get, inventory, static_pages) and not issues else 1)
