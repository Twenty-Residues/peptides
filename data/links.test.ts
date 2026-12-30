import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { news } from "../src/lib/news";
import records from "./records.json";

test("Australian tirzepatide cites the verified ARTG 439690 public summary", () => {
  const row = records.jurisdictions.find(r => r.id === "tirzepatide-AU")!;
  assert.equal(row.status, "prescription");
  assert.match(row.detail ?? "", /ARTG 439690/);
  const url = new URL(row.citation_url);
  assert.equal(url.origin + url.pathname, "https://www.ebs.tga.gov.au/servlet/xmlmillr6");
  assert.equal(url.searchParams.get("docid"), "439690");
  assert.equal(url.searchParams.get("agid"), "(PrintDetailsPublic)");
});

// Run the real CLI offline, including URL deduplication, reporting and exit status.
function checkLinks(responses: Record<string, { status?: number; url?: string; error?: string }>) {
  const mock = `
    const responses = ${JSON.stringify(responses)};
    globalThis.fetch = async href => {
      const r = responses[href] ?? {};
      if (r.error) throw new Error(r.error, { cause: { code: r.error } });
      return { status: r.status ?? 200, url: r.url ?? href };
    };
  `;
  return spawnSync(process.execPath, [
    "--experimental-strip-types", "--import", "data:text/javascript," + encodeURIComponent(mock),
    "scripts/check-links.mjs",
  ], { encoding: "utf8" });
}

test("unchanged registry roots are reachable", () => {
  const result = checkLinks({});
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /0 unverifiable .*0 dead/);
});

test("rate limiting and connection timeouts warn without failing the run", () => {
  const result = checkLinks({
    "https://products.mhra.gov.uk/": { status: 429 },
    "https://www.ebs.tga.gov.au/": { error: "UND_ERR_CONNECT_TIMEOUT" },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 unverifiable .*0 dead/);
});

test("each URL counts once, including dead records and redirects to search or home", () => {
  const urls = records.jurisdictions.filter(r => r.status === "prescription").map(r => r.citation_url);
  const [a, b, c, d, e, f] = [...new Set(urls)];
  const result = checkLinks({
    [a]: { status: 404 },
    [b]: { status: 410 },
    [c]: { url: new URL("/", c).href },
    [d]: { url: "https://pubmed.ncbi.nlm.nih.gov/?term=retired" },
    [e]: { url: "https://example.org/search/results" },
    [f]: { error: "ENOTFOUND" },
  });
  assert.equal(result.status, 1);
  const counts = result.stderr.match(/6 dead, 0 unverifiable, (\d+) ok of (\d+)/);
  assert.ok(counts, result.stderr);
  assert.equal(Number(counts[1]) + 6, Number(counts[2]));
});

test("dead news citations are counted once and identify every citing story", () => {
  const citations = news.flatMap(story =>
    story.sources.map(source => ({ href: source.href, slug: story.slug })),
  );
  const responses = Object.fromEntries(citations.map(({ href }) => [href, { status: 404 }]));
  const result = checkLinks(responses);
  assert.equal(result.status, 1, result.stdout);
  const failures = result.stderr.split("\n").filter(line => line.startsWith("  - "));
  assert.equal(failures.length, Object.keys(responses).length);
  for (const { href, slug } of citations) {
    const failure = failures.find(line => line.startsWith(`  - ${href} →`));
    assert.ok(failure?.includes(`news/${slug}`), `Missing news/${slug} for ${href}`);
  }
});

test("the checker includes original papers identified only by publication notices", () => {
  const url = "https://pubmed.ncbi.nlm.nih.gov/25187433/";
  const result = checkLinks({ [url]: { status: 404 } });
  assert.equal(result.status, 1, result.stdout);
  assert.ok(result.stderr.includes(url));
  assert.match(result.stderr, /dihexa/);
});

test("transient network failures are not declared dead citations", () => {
  const result = checkLinks({
    "https://products.mhra.gov.uk/": { error: "ECONNRESET" },
    "https://www.ebs.tga.gov.au/": { error: "EAI_AGAIN" },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 unverifiable .*0 dead/);
});

test("a redirect to a different PubMed record fails identity checking", () => {
  const url = "https://pubmed.ncbi.nlm.nih.gov/25187433/";
  const result = checkLinks({ [url]: { url: "https://pubmed.ncbi.nlm.nih.gov/12345678/" } });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /25187433\/ → redirected to .*12345678/);
});
