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

const RECORDS = [
  ["PMID", /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/],
  ["PMCID", /^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(PMC\d+)\/?$/],
  ["DOI", /^https:\/\/doi\.org\/(10\..+)$/],
  ["NCT", /^https:\/\/clinicaltrials\.gov\/study\/(NCT\d{8})\/?$/],
] as const;

/** A cited record, with the identifier its URL carries. Only a PubMed or PMC record is called an article. */
export function citation(s: Source): Node {
  for (const [propertyID, pattern] of RECORDS) {
    const value = pattern.exec(s.href)?.[1];
    if (value) return {
      "@type": propertyID.startsWith("PM") ? "ScholarlyArticle" : "CreativeWork", name: s.label, url: s.href,
      identifier: { "@type": "PropertyValue", propertyID, value },
    };
  }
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

/** Questions shown on the page, word for word. No questions, no node. */
export function faqPage(faqs: { q: string; a: string; sources?: Source[] }[] = []): Node[] {
  if (!faqs.length) return [];
  return [{
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question", name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a, ...(f.sources?.length ? { citation: f.sources.map(citation) } : {}) },
    })),
  }];
}
