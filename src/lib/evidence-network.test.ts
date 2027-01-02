import assert from "node:assert/strict";
import test from "node:test";
import { evidenceNetwork } from "./evidence-network";

test("network nodes and edges are unique and point to existing nodes", () => {
  const graph = evidenceNetwork();
  const ids = new Set(graph.nodes.map(node => node.id));
  assert.equal(ids.size, graph.nodes.length);
  for (const edge of graph.edges) {
    assert.ok(ids.has(edge.from), `missing edge source: ${edge.from}`);
    assert.ok(ids.has(edge.to), `missing edge target: ${edge.to}`);
  }
});

test("claim citations remain explicitly attached to registered claim nodes", () => {
  const graph = evidenceNetwork();
  const claimIds = new Set(graph.nodes.filter(node => node.type === "claim").map(node => node.id));
  const sourceIds = new Set(graph.nodes.filter(node => node.type === "source").map(node => node.id));
  assert.ok(graph.edges.some(edge => edge.relation === "cites"));
  for (const edge of graph.edges.filter(edge => edge.relation === "cites")) {
    assert.ok(claimIds.has(edge.from));
    assert.ok(sourceIds.has(edge.to));
  }
});

test("fixed source URLs are deduplicated and recognized only by stable URL patterns", () => {
  const graph = evidenceNetwork();
  const sources = graph.nodes.filter(node => node.type === "source");
  assert.equal(new Set(sources.map(source => source.url)).size, sources.length);
  assert.ok(sources.some(source => source.sourceKind === "PubMed" && source.recordId === "33567185"));
  assert.ok(sources.some(source => source.sourceKind === "FDA"));
});

test("network explicitly disclaims evidentiary inference from citation edges", () => {
  assert.match(evidenceNetwork().relationshipNote, /does not imply/i);
});
