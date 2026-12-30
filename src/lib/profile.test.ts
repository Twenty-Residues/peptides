import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppRouterContext, type AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { GetServerSidePropsContext } from "next";
import PeptidePage, { getServerSideProps } from "../pages/peptides/[slug]";

test("profile links preserve the starting peptide and point to rendered sections", async () => {
  for (const slug of ["semaglutide", "ghk-cu", "dihexa"]) {
    const response = await getServerSideProps({
      params: { slug }, query: {}, req: { headers: {} }, res: { setHeader() {} },
    } as unknown as GetServerSidePropsContext);
    if (!response.props) assert.fail(slug);
    // The shared search palette reads the router during server rendering.
    const html = renderToStaticMarkup(createElement(
      AppRouterContext.Provider, { value: {} as AppRouterInstance },
      createElement(PeptidePage, response.props),
    ));
    assert.ok(html.includes(`href="/peptides?pick=${slug}"`));
    for (const peer of response.props.related) {
      assert.ok(html.includes(`href="/compare?pick=${slug}&amp;pick=${peer.slug}"`));
    }
    const index = html.match(/<nav aria-label="On this page">([\s\S]+?)<\/nav>/)?.[1];
    assert.ok(index?.includes('href="#related"'));
    for (const [, id] of index!.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes(`id="${id}"`), slug + " missing " + id);
    }
  }
});
