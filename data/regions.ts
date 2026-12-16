import type { Data } from "./schema";

export type Entry = Data["jurisdictions"][number];
type Region = Entry["region"];

export const regions = {
  US: "United States", UK: "United Kingdom", EU: "European Union",
  AU: "Australia", CA: "Canada",
} satisfies Record<Region, string>;

export const authority = {
  US: "FDA", UK: "MHRA", EU: "EMA", AU: "TGA", CA: "Health Canada",
};

const eu = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" "));

export function selectRegion(query: unknown, country: unknown): Region {
  if (typeof query === "string" && Object.hasOwn(regions, query)) return query as Region;
  if (typeof country !== "string") return "US";
  const code = country.toUpperCase();
  if (code === "GB" || code === "UK") return "UK";
  if (eu.has(code)) return "EU";
  return code === "CA" || code === "AU" ? code : "US";
}

const hosts: Record<Region, string[]> = {
  US: ["www.accessdata.fda.gov", "www.fda.gov", "dailymed.nlm.nih.gov"],
  UK: ["www.gov.uk", "products.mhra.gov.uk"],
  EU: ["www.ema.europa.eu"], AU: ["www.ebs.tga.gov.au", "www.tga.gov.au"],
  CA: ["health-products.canada.ca"],
};

export function checkRegions(data: Data, now = Date.now()) {
  const seen = new Set<string>();
  for (const row of data.jurisdictions) {
    const url = new URL(row.citation_url);
    if (!hosts[row.region].includes(url.hostname) || url.username || url.password || url.port)
      throw new Error(row.id + ": expected regional regulator");
    if (row.status !== "unknown" && !row.detail)
      throw new Error(row.id + ": missing product scope");
    if (Date.parse(row.checked_at) > now) throw new Error(row.id + ": future check");
    seen.add(row.compound_id + "/" + row.region);
  }
  for (const c of data.compounds) for (const region of Object.keys(regions)) {
    if (!seen.has(c.id + "/" + region)) throw new Error(c.id + ": missing " + region);
  }
}
