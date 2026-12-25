import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GlossaryEntry } from "@/components/GlossaryEntry";
import { loadEditorial } from "../../data/catalog";
import { peptides } from "./peptides";
import { citation, DEFINITION_ID, entity, faqPage, medicalWebPage, serialize, substance } from "./structured-data";

const cite = (href: string) => citation({ label: "A record", href });

test("a citation carries the identifier in its URL and nothing invented", () => {
  assert.deepEqual(cite("https://pubmed.ncbi.nlm.nih.gov/123/").identifier, { "@type": "PropertyValue", propertyID: "PMID", value: "123" });
  assert.equal(cite("https://pmc.ncbi.nlm.nih.gov/articles/PMC12/")["@type"], "ScholarlyArticle");
  assert.equal(cite("https://clinicaltrials.gov/study/NCT07437547")["@type"], "CreativeWork");
  assert.equal(cite("https://www.fda.gov/drugs").identifier, undefined);
});

test("only a peptide a regulator has approved is called a drug", () => {
  for (const p of peptides) {
    const node = entity(p);
    assert.equal(node["@type"], (p.regulatory?.status ?? "research-only") === "research-only" ? "Substance" : "Drug", p.slug);
    assert.equal(substance(p)["@id"], node["@id"]);
  }
  assert.equal(entity(peptides.find(p => p.slug === "bpc-157")!)["@type"], "Substance");
  assert.equal(entity(peptides.find(p => p.slug === "semaglutide")!)["@type"], "Drug");
});

test("a page claims no review or question it does not have", () => {
  const page = medicalWebPage({ name: "A", path: "/a", description: "B" });
  for (const key of ["lastReviewed", "reviewedBy", "dateModified", "citation", "about"]) assert.equal(key in page, false, key);
  assert.deepEqual(faqPage([]), []);
});

test("script output cannot close its own tag", () => {
  assert.doesNotMatch(serialize({ name: "</script><b>" }), /</);
});

test("the speakable selector finds the definition and only the definition", () => {
  for (const record of loadEditorial().glossary) {
    const html = renderToStaticMarkup(createElement(GlossaryEntry, { record }));
    const marked = html.split(`id="${DEFINITION_ID}"`);
    assert.equal(marked.length, 2, record.slug);
    const nodes = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]);
    const page = nodes.find((n: { speakable?: unknown }) => n.speakable);
    assert.deepEqual(page.speakable.cssSelector, ["#" + DEFINITION_ID]);
    assert.equal(page.mainEntity.description, record.definition);
  }
});
