import { checkPriceSources } from "../data/ingestion";
import { checkCoverage } from "../data/studies";
import { loadData, editorialPairs } from "../data/catalog";
import { validate } from "../data/validate";

const data = loadData();
for (const warning of validate(data)) console.warn(warning);
checkCoverage(data);
checkPriceSources(data);
const pending = editorialPairs.filter(p => !data.comparisons.some(c => c.slug === p.slug));
console.log("Validated", Object.entries(data).map(([key, rows]) => rows.length + " " + key).join(", "));
if (pending.length) console.warn(pending.length + " editorial pairs awaiting structured review");
