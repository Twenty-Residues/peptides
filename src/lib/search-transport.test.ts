import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSearchIndex, searchIndex } from "./search";
import { packSearchIndex, unpackSearchIndex } from "./search-transport";

test("packed search transport is lossless and retains result order", () => {
  const index = buildSearchIndex();
  const packed = packSearchIndex(index);
  const decoded = unpackSearchIndex(JSON.parse(JSON.stringify(packed)));
  assert.deepEqual(decoded, JSON.parse(JSON.stringify(index)));
  assert.ok(JSON.stringify(packed).length < JSON.stringify(index).length * 0.85);
  for (const query of ["reta", "PT-141", "CJC", "tymosin", "what is GLP-1", "semaglutide vs tirzepatide"]) {
    assert.deepEqual(searchIndex(decoded, query), searchIndex(JSON.parse(JSON.stringify(index)), query));
  }
});
