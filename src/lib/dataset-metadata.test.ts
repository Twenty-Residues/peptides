import assert from "node:assert/strict";
import { test } from "node:test";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import CatalogPage from "../app/peptides/page";
import ComparePage from "../app/compare/page";
import DataPage from "../app/data/page";
import { DATASET_LICENSE } from "./dataset";
import { site } from "./site";

function dataset(page: ReactElement<{ children: ReactNode }>) {
  const records = Children.toArray(page.props.children).flatMap(child => {
    if (!isValidElement<React.ComponentProps<"script">>(child) || child.type !== "script" ||
        child.props.type !== "application/ld+json") return [];
    const record = JSON.parse(String(child.props.dangerouslySetInnerHTML?.__html));
    return record["@type"] === "Dataset" ? [record] : [];
  });
  assert.equal(records.length, 1);
  return records[0];
}

test("dataset attribution agrees with the export citation on every dataset page", async () => {
  const catalog = dataset(await CatalogPage({ searchParams: Promise.resolve({}) }));
  const data = dataset(DataPage());
  const comparison = dataset(await ComparePage({ searchParams: Promise.resolve({}) }));
  for (const record of [catalog, data, comparison]) {
    assert.deepEqual(record.creator, { "@type": "Organization", name: site.org, url: site.url });
  }
  assert.equal(catalog.url, site.url + "/peptides");
  assert.equal(catalog.license, DATASET_LICENSE.url);
  assert.equal(data.license, catalog.license);
  assert.equal(catalog.distribution.contentUrl, site.url + "/data/claims.json");
  assert.ok(data.distribution.some((file: { contentUrl: string }) =>
    file.contentUrl === catalog.distribution.contentUrl));
});
