import type { Data } from "./schema";

type Offer = Data["offers"][number];
type Quote = Pick<Offer, "price_cents" | "vial_mg">;

// Divide by the decimal vial weight as printed, rounding only at the end.
// JS floating point would round some half-cent values down.
function ratio({ price_cents, vial_mg }: Quote) {
  if (!Number.isSafeInteger(price_cents) || price_cents < 0 ||
      !Number.isFinite(vial_mg) || vial_mg <= 0) throw new Error("Invalid quote");
  const [digits, exponent = "0"] = String(vial_mg).split("e");
  const [whole, fraction = ""] = digits.split(".");
  const scale = fraction.length - Number(exponent);
  return {
    cents: BigInt(price_cents) * 10n ** BigInt(Math.max(0, scale)),
    weight: BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, -scale)),
  };
}

export function perMg(quote: Quote) {
  const { cents, weight } = ratio(quote);
  const rounded = (2n * cents + weight) / (2n * weight);
  return (rounded / 100n) + "." + String(rounded % 100n).padStart(2, "0");
}

export function sortOffers<T extends Quote & Pick<Offer, "id" | "in_stock">>(
  offers: T[], descending = false,
) {
  return [...offers].sort((a, b) => {
    if (a.in_stock !== b.in_stock) return a.in_stock ? -1 : 1;
    const x = ratio(a), y = ratio(b);
    const delta = x.cents * y.weight - y.cents * x.weight;
    if (!delta) return a.id.localeCompare(b.id);
    return (delta < 0n ? -1 : 1) * (descending ? -1 : 1);
  });
}

type Vendor = Data["vendors"][number];

export function rowDetails(offer: Offer, vendor: Vendor, now: number) {
  const age = now - Date.parse(offer.last_checked_at);
  return {
    ...offer,
    vendor: vendor.name,
    shipsFrom: vendor.ships_from,
    affiliate: vendor.affiliate,
    unit: perMg(offer),
    stale: age > 10 * 86_400_000,
    expired: age > 21 * 86_400_000,
  };
}

export type PriceRow = ReturnType<typeof rowDetails>;

export function priceGroups(data: Data, compound: string, descending: boolean, now: number) {
  const vendors = new Map(data.vendors.map(v => [v.id, v]));
  const byCurrency = new Map<string, PriceRow[]>();
  for (const offer of data.offers) {
    if (offer.compound_id !== compound) continue;
    const vendor = vendors.get(offer.vendor_id);
    if (!vendor) throw new Error("Unknown vendor " + offer.vendor_id);
    const row = rowDetails(offer, vendor, now);
    const group = byCurrency.get(offer.currency) ?? [];
    group.push(row);
    byCurrency.set(offer.currency, group);
  }
  let position = 0;
  return [...byCurrency.keys()].sort().map(currency => ({
    currency,
    rows: sortOffers(byCurrency.get(currency)!, descending).map(row => ({ ...row, position: ++position })),
  }));
}

export function outbound(row: PriceRow & { position: number }) {
  return {
    vendor: row.vendor_id, compound: row.compound_id, vial: row.vial_mg,
    position: row.position, price_per_mg: Number(row.unit), currency: row.currency,
  };
}
