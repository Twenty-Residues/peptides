import { createHash } from "node:crypto";
import type { Source } from "../src/lib/peptides";

export function sourceId(url: string) {
  return "ref-" + createHash("sha256").update(url).digest("hex").slice(0, 20);
}

/** DailyMed addresses a label by set id, so the citation key is part of that URL. */
export const FORZINITY = "drugInfo.cfm?setid=146bf34c";
export const GLEMWAY = "drugInfo.cfm?setid=74b84f50";

// Pin product documents to the reviewed URL. A replacement label requires
// an explicit citation update even if its product name stays the same.
const documents = new Map([
  ["jem157w", "ref-b92281abeccd791a8d04"], // AOD-9604 human safety report
  ["215256", "ref-2be97cdf3c37c3d2f7b7"], // Wegovy
  ["217806", "ref-a4836867c35f23cbba7a"], // Zepbound
  ["215866", "ref-a9da0b0942a9cdf1096d"], // Mounjaro
  ["210797", "ref-aad23118508618acf12f"], // Scenesse
  ["206321", "ref-8e1ca6b9b83396c7fd04"], // Saxenda
  [FORZINITY, "ref-8c4d7360f96b375d4d1d"], // Forzinity (elamipretide, SS-31)
  [GLEMWAY, "ref-c8b4594f4c496e61fa57"], // Glemway (semaglutide and cagrilintide)
  ["022505s018", "ref-f29684d6eb508d3309b2"], // Egrifta SV
  ["022505s020", "ref-8a5393e89b18ffc000c0"], // Egrifta WR
  ["210557", "ref-d47e61d33dfe11875176"], // Vyleesi
  ["certain-bulk-drug-substances-use-compounding", "ref-6b2b6b7f5b303448d763"],
  ["2013-04827", "ref-85fb596afb21f791826d"], // Geref withdrawal determination
  ["selank-instructions", "ref-1b3e5673566769b1ce1f"],
  ["deltaran-instructions", "ref-59d618b8bcd7310bde12"], // DSIP nasal product, reprint
  ["semax-instructions", "ref-2f523201c7914a9eb8c3"],
]);

/** Resolve only within the records supplied by the relevant entry or pair. */
export function requireSource(sources: readonly Source[], key: string, context: string): Source {
  const id = documents.get(key);
  let href: string | undefined;
  if (/^\d+$/.test(key)) href = `https://pubmed.ncbi.nlm.nih.gov/${key}/`;
  else if (/^PMC\d+$/.test(key)) href = `https://pmc.ncbi.nlm.nih.gov/articles/${key}/`;
  else if (/^NCT\d{8}$/.test(key)) href = `https://clinicaltrials.gov/study/${key}`;
  else if (key === "P62328") href = `https://www.uniprot.org/uniprotkb/${key}/entry`;

  const match = sources.find(s => id ? sourceId(s.href) === id : s.href === href);
  if (!match) throw new Error(context + ": missing source " + key);
  return match;
}
