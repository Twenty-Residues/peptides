/**
 * Rewrite each glossary entry's `compounds` from the monographs that use the
 * term. Run it after editing a monograph or a term:
 *
 *   npm run link:glossary
 *
 * A unit test fails when an entry is out of date.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { monographsUsing } from "../data/glossary-links";
import { glossary } from "../src/data/glossary";

let changed = 0;
for (const g of glossary) {
  const path = new URL(`../src/data/glossary/${g.slug}.ts`, import.meta.url);
  const before = readFileSync(path, "utf8");
  if (!/^ {2}compounds: \[[^\]]*\],$/m.test(before)) throw new Error(g.slug + ": no compounds line to rewrite");
  const after = before.replace(/^ {2}compounds: \[[^\]]*\],$/m, `  compounds: ${JSON.stringify(monographsUsing(g)).replaceAll(",", ", ")},`);
  if (after !== before) { writeFileSync(path, after); changed++; }
}
console.log(`${glossary.length} entries, ${changed} updated`);
