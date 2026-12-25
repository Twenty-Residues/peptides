/**
 * schema.org nodes, built from the records a page already shows. Nothing here
 * may say more than the visible page does. Pure and small: the Pages Router
 * pages call it from their components.
 */
import type { Source } from "./peptides";
import { reviewMetadata, type ReviewDates } from "./review";
import { editorial, site } from "./site";

type Node = Record<string, unknown>;

/** Script-safe JSON. Several nodes share one context. */
export function serialize(...nodes: Node[]) {
  return JSON.stringify(nodes.map(node => ({ "@context": "https://schema.org", ...node }))).replace(/</g, "\\u003c");
}

/** Ancestors from Home down to this page. */
export function breadcrumbs(trail: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((c, i) => ({
      "@type": "ListItem", position: i + 1, name: c.name, item: site.url + c.path,
    })),
  };
}

export function citation(s: Source): Node {
  return { "@type": "CreativeWork", name: s.label, url: s.href };
}

export type PageFacts = {
  name: string;
  path: string;
  description: string;
  dates?: ReviewDates;
  sources?: Source[];
  about?: Node[];
};

function page(type: string, { name, path, description, dates = {}, sources = [], about = [] }: PageFacts): Node {
  return {
    "@type": type, name, url: site.url + path, description,
    ...reviewMetadata(dates, editorial.writtenBy),
    author: { "@type": "Organization", name: editorial.writtenBy },
    ...(about.length ? { about } : {}),
    ...(sources.length ? { citation: sources.map(citation) } : {}),
  };
}

export const medicalWebPage = (facts: PageFacts) => page("MedicalWebPage", facts);
/** For records about rules, terms or notices rather than medicine. */
export const webPage = (facts: PageFacts) => page("WebPage", facts);
