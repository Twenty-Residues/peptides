import { checkRegions } from "../data/regions";
import { checkPriceSources } from "../data/ingestion";
import { checkCoverage } from "../data/studies";
import { loadData, editorialPairs } from "../data/catalog";
import { validate } from "../data/validate";

const data = loadData();
for (const warning of validate(data)) console.warn(warning);
checkCoverage(data);
checkRegions(data);
checkPriceSources(data);
if (editorialPairs.length !== data.comparisons.length) throw new Error("Unreviewed comparison");
console.log("Validated", Object.entries(data).map(([key, rows]) => rows.length + " " + key).join(", "));
