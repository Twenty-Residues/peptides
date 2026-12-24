import assert from "node:assert/strict";
import test from "node:test";
import { monographsUsing, namePattern } from "./glossary-links";
import { glossary } from "../src/data/glossary";

test("a term matches whole words, plurals and hyphen variants", () => {
  assert.match("Two receptor agonists were compared.", namePattern("agonist"));
  assert.match("its half life is short", namePattern("half-life"));
  assert.doesNotMatch("An antagonist blocks it.", namePattern("agonist"));
  assert.doesNotMatch("GLP-1 rose", namePattern("GLP-10"));
});

test("an acronym matches only in capitals", () => {
  assert.match("the 95% CI excluded 1", namePattern("CI"));
  assert.doesNotMatch("ci", namePattern("CI"));
});

test("glossary entries list the monographs that use the term", () => {
  for (const g of glossary) assert.deepEqual(g.compounds, monographsUsing(g), `${g.slug}: run npm run link:glossary`);
});
