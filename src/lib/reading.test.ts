import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { feature, features, questions, type FeaturePath } from "./reading";

test("five homepage questions reach five different essays", () => {
  assert.equal(questions.length, 5);
  assert.equal(new Set(questions.map(q => q.path)).size, 5);
  for (const q of questions) assert.ok(feature(q.path).title);
});

test("each featured essay has one next read and the route visits the whole collection", () => {
  const seen = new Set<FeaturePath>();
  const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
  let path: FeaturePath = features[0].path;
  while (!seen.has(path)) {
    seen.add(path);
    const page: string = readFileSync("src/app"+path+"/page.tsx", "utf8");
    assert.equal(page.match(/<NextRead /g)?.length, 1, path);
    assert.ok(page.includes('<NextRead from="'+path+'"'), path);
    assert.ok(sitemap.includes(path), path);
    path = feature(path).next;
  }
  assert.equal(path, features[0].path);
  assert.equal(seen.size, features.length);
});
