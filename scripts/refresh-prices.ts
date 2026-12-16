import overrides from "../data/price-overrides.json";
import { readFile, writeFile, rename } from "node:fs/promises";
import { loadData } from "../data/catalog";
import { aminoCatalog, checkPriceSources, importSnapshot, reader } from "../data/ingestion";
import { validate } from "../data/validate";
import feeds from "../data/feeds.json";

async function main() {
  const [id, file] = process.argv.slice(2);
  if (id === "amino-club" && !file) {
    const snapshot = await reader(".next/cache/vendor-feeds")(feeds[id].catalog);
    const links = aminoCatalog(snapshot.body);
    console.log(links.length, "starting prices only at", snapshot.checked);
    console.log("No offer changes. Supply a verified export with vial weights, stock and COAs.");
    return;
  }
  if (!file) throw new Error("Usage: npm run prices:refresh -- <vendor-id> <local-export.json>");
  const path = "data/records.json";
  const raw = JSON.parse(await readFile(path, "utf8"));
  const input = JSON.parse(await readFile(file, "utf8"));
  const next = { ...raw, ...importSnapshot(raw, id, input) };
  const view = loadData(next, overrides);
  checkPriceSources(view);
  for (const warning of validate(view)) console.warn(warning);
  const temp = path + "." + process.pid;
  await writeFile(temp, JSON.stringify(next, null, 2) + "\n");
  await rename(temp, path);
  console.log("Updated", id, "with", input.offers.length, "offers. Review the diff before publication.");
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
