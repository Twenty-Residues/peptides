import type { Data } from "./schema";

type Range = Data["price_ranges"][number];
type Source = Data["sources"][number];

const DAY = 86_400_000;

export const CATEGORIES = {
  catalog: {
    title: "Catalog peptides",
    blurb: "Stock reference peptides sold in fixed pack sizes, quoted per milligram or per pack.",
  },
  custom: {
    title: "Custom synthesis",
    blurb: "Made to order from a sequence, usually quoted per residue or per peptide.",
  },
} as const;

const BASIS: Record<Range["basis"], string> = {
  per_mg: "per mg",
  per_residue: "per residue",
  per_peptide: "per peptide",
};

export function formatRange(r: Pick<Range, "low" | "high" | "currency" | "basis">) {
  // One decimal setting for both ends, so "$3.50–$12.00" never mixes styles.
  const digits = Number.isInteger(r.low) && Number.isInteger(r.high) ? 0 : 2;
  const money = (value: number) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: r.currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(value);
  const span = r.low === r.high ? money(r.low) : money(r.low) + "–" + money(r.high);
  return span + " " + BASIS[r.basis];
}

export function priceRanges(data: Pick<Data, "price_ranges" | "sources">, now: number) {
  const sources = new Map<string, Source>(data.sources.map(s => [s.id, s]));
  const rows = data.price_ranges.map(r => {
    const source = sources.get(r.source_id);
    if (!source) throw new Error(r.id + ": unknown source " + r.source_id);
    return {
      ...r,
      range: formatRange(r),
      source: { url: source.url, title: source.title ?? new URL(source.url).hostname },
      dated: now - Date.parse(r.observed_at) > 365 * DAY,
    };
  });
  return (Object.keys(CATEGORIES) as Range["category"][]).map(category => ({
    category,
    ...CATEGORIES[category],
    rows: rows.filter(r => r.category === category)
      .sort((a, b) => a.item.localeCompare(b.item, "en") || a.currency.localeCompare(b.currency) || a.low - b.low),
  }));
}
