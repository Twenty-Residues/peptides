import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";

// Regenerate the two C-alpha traces from each deposited asymmetric unit.
// Keep author numbering so discontinuities never imply modeled bonds.
for (const [id, count, start] of [["7KI0",30,7],["7RGP",31,1],["7RBT",32,1]]) {
  const source = "https://files.rcsb.org/download/" + id + ".pdb";
  const res = await fetch(source, {signal: AbortSignal.timeout(25000)});
  if (!res.ok) throw Error(id + " " + res.status);
  const raw = await res.text();
  const lines = raw.split("\n");
  const compounds = lines.filter(l => l.startsWith("COMPND")).map(l => l.slice(10).trim()).join(" ");
  console.log(id, compounds);
  const receptor = compounds.split("MOL_ID:").find(m => /receptor/i.test(m));
  const chain = receptor?.match(/CHAIN:\s*(\w)\s*;/)?.[1];
  if (!chain || chain === "P") throw Error("Check receptor " + id);
  function trace(key) {
    return lines.filter(l => /^(ATOM  |HETATM)/.test(l) && l[21] === key &&
      l.slice(12,16).trim() === "CA" && " A".includes(l[16]) && l.slice(76,78).trim() === "C")
      .map(l => [Number(l.slice(22,26)), ...[30,38,46].map(i => Number(l.slice(i,i+8)))]);
  }
  const peptide = trace("P"), target = trace(chain);
  console.log(id, chain, target.length, peptide.length, peptide[0], peptide.at(-1));
  if (target.length < 200 || peptide.length !== count || peptide.some(([n], i) => n !== i + start) ||
      [...target, ...peptide].some(row => !row.every(Number.isFinite))) throw Error("Check coverage " + id);
  const sha256 = createHash("sha256").update(raw).digest("hex");
  const data = {id, source, sha256, chain, peptide, target};
  await writeFile("public/molecular-plates/" + id + ".json", JSON.stringify(data)+"\n");
}
