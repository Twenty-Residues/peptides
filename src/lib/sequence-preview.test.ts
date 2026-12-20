import { test } from "node:test";
import assert from "node:assert/strict";
import { getPeptide } from "./peptides";
import { sequencePreview } from "./sequence-preview";

function preview(slug: string, width: number) {
  const input = getPeptide(slug)?.sequence?.residues;
  assert.ok(input);
  const svg = sequencePreview(input, width, {
    ink: "currentColor", fill: "none", ring: "currentColor", muted: "currentColor",
  });
  if (!svg) return null;
  assert.ok(Number(svg.match(/width="(\d+)"/)?.[1]) <= width);
  return {
    labels: Array.from(svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g), m => m[1]),
    runs: svg.match(/<path /g)?.length ?? 0,
  };
}

test("BPC-157 preserves one proline underline and the total at every card width", () => {
  for (const [width, visible] of [[230, 6], [280, 8], [420, 15]]) {
    assert.deepEqual(preview("bpc-157", width), {
      labels: [..."GEPPPGKPADDAGLV".slice(0, visible), ...(visible < 15 ? ["…"] : []), "15 residues"],
      runs: 1,
    });
  }
});

test("short sequences fit, prose stays unillustrated, and long counts stay exact", () => {
  assert.deepEqual(preview("kpv", 230)?.labels, ["K", "P", "V", "3 residues"]);
  assert.equal(preview("semaglutide", 420), null);
  assert.deepEqual(preview("ll-37", 420)?.labels, [..."LLGDFFRKSKEKIGK", "…", "37 residues"]);
});

test("modified labels are never split at the edge of a card", () => {
  assert.deepEqual(preview("ipamorelin", 230)?.labels,
    ["Aib", "His", "D-2-Nal", "…", "5 residues"]);
  assert.deepEqual(preview("ipamorelin", 420)?.labels,
    ["Aib", "His", "D-2-Nal", "D-Phe", "Lys", "5 residues"]);
});
