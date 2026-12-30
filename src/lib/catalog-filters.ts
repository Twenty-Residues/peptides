import { getCategory, inCategory } from "./categories";
import type { CatalogCard } from "./discovery";
import type { Tier } from "./evidence";
import { searchCards } from "./synonyms";

export type CatalogFilters = {
  q: string;
  category: string;
  tier: Tier | 0;
  sort: "evidence" | "name";
};

export type CatalogParams = Partial<Record<keyof CatalogFilters, string | string[]>>;

// Next passes arrays for repeated keys. Match URLSearchParams.get.
export function readFilters(params: CatalogParams): CatalogFilters {
  function first(key: keyof CatalogFilters) {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  }
  const tier = first("tier");
  return {
    q: first("q").trim(),
    category: getCategory(first("category"))?.slug ?? "",
    tier: /^[1-4]$/.test(tier) ? Number(tier) as Tier : 0,
    sort: first("sort") === "name" ? "name" : "evidence",
  };
}

export function catalogHref({ q, category, tier, sort }: CatalogFilters) {
  const query = new URLSearchParams();
  if (q.trim()) query.set("q", q.trim());
  if (category) query.set("category", category);
  if (tier) query.set("tier", String(tier));
  if (sort !== "evidence") query.set("sort", sort);
  return query.size ? `/peptides?${query}` : "/peptides";
}

export function filterCatalog(cards: readonly CatalogCard[], filters: CatalogFilters) {
  const category = getCategory(filters.category);
  return searchCards(cards, filters.q).filter(p =>
    (!category || inCategory(p, category)) && (!filters.tier || p.floor === filters.tier)
  ).sort((a, b) => {
    const rank = filters.sort === "name" ? 0 : (a.floor ?? 5) - (b.floor ?? 5);
    return rank || a.name.localeCompare(b.name, "en");
  });
}
