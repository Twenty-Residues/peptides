import assert from "node:assert/strict";
import test from "node:test";
import { peptides } from "./peptides";
import { molecularPresentation } from "./molecular-presentation";

test("each schematic feature maps to visible marks and an explanation", () => {
  const reviewed = peptides.flatMap(p => {
    const view = molecularPresentation(p);
    if (!view?.schematic) return [];
    const html = view.strip!;
    const controls = html.match(/type="radio"/g) ?? [];
    const marks = new Set([...html.matchAll(/data-feature="(\d+)"/g)].map(m => Number(m[1])));
    assert.ok(controls.length > 0 && controls.length <= 4, p.slug);
    assert.deepEqual(marks, new Set(controls.map((_, i) => i + 1)), p.slug);
    controls.forEach((_, i) => assert.ok(html.includes(`id="anatomy-${i}"`), p.slug));
    return [p.slug];
  });
  assert.ok(reviewed.length > 0);
});
