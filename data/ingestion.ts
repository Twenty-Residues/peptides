import feeds from "./feeds.json";
import { parseData, type Data } from "./schema";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const DAY = 86_400_000;
type Snapshot = { body: string; checked: string };

// Adapters run sequentially. Each origin has an independent request budget.
// Cache the original observation time, never the time the cache was read.
export function reader(directory: string, request = fetch, pause: (ms: number) => Promise<void> = sleep, now = Date.now) {
  const next = new Map<string, number>();
  return async function read(url: string): Promise<Snapshot> {
    const { origin, protocol } = new URL(url);
    if (protocol !== "https:") throw new Error("Expected an HTTPS feed");
    const path = join(directory, createHash("sha256").update(url).digest("hex") + ".json");
    try {
      const cached: Snapshot = JSON.parse(await readFile(path, "utf8"));
      const age = now() - Date.parse(cached.checked);
      if (age >= 0 && age < DAY && typeof cached.body === "string") return cached;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const delay = (next.get(origin) ?? 0) - now();
      if (delay > 0) await pause(delay);
      next.set(origin, now() + 2500);
      let response: Response;
      try {
        response = await request(url, {
          headers: { "User-Agent": "Peptides.info research index (+https://peptides.info/about)" },
          signal: AbortSignal.timeout(25000), redirect: "error",
        });
      } catch (error) {
        if (attempt === 2) throw error;
        next.set(origin, now() + 3000 * 2 ** attempt);
        continue;
      }
      if (response.ok) {
        const body = await response.text();
        if (!body.trim()) throw new Error("Empty response for " + url);
        const snapshot = { checked: new Date(now()).toISOString(), body };
        await mkdir(directory, { recursive: true });
        const tmp = path + "." + process.pid;
        await writeFile(tmp, JSON.stringify(snapshot));
        await rename(tmp, path);
        return snapshot;
      }
      await response.body?.cancel();
      if (response.status !== 429 && response.status < 500)
        throw new Error(url + " HTTP " + response.status);
      const after = response.headers.get("retry-after") ?? "";
      const wait = /^\d+$/.test(after) ? Number(after) * 1000 : Date.parse(after) - now();
      next.set(origin, now() + Math.max(wait || 0, 3000 * 2 ** attempt));
      if (wait > 120000) break;
    }
    throw new Error("Feed unavailable, retry later: " + url);
  };
}

type Offer = Data["offers"][number];
type SnapshotData = Pick<Data, "vendors" | "offers">;

function feedFor(id: string) {
  if (!Object.hasOwn(feeds, id)) throw new Error("Unapproved feed " + id);
  return feeds[id as keyof typeof feeds];
}

function checkProduct(id: string, url: string) {
  const { host } = feedFor(id);
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password ||
      parsed.port || ![host, "www." + host].includes(parsed.hostname) || parsed.pathname === "/")
    throw new Error("Expected product URL on approved host for " + id);
}

// This public listing only quotes a floor. Never turn one into a vial offer.
export function aminoCatalog(body: string) {
  const products = new Set<string>();
  for (const line of body.split(/\r?\n/)) {
    const match = line.match(/ - From \$[\d,.]+ USD: (https:\/\/\S+)\s*$/);
    if (!match) continue;
    checkProduct("amino-club", match[1]);
    products.add(match[1]);
  }
  if (!products.size) throw new Error("No catalog listings found. Check source format.");
  return [...products];
}

export function checkPriceSources(data: SnapshotData) {
  const seen = new Set<string>();
  for (const vendor of data.vendors) {
    feedFor(vendor.id);
    if (vendor.affiliate || vendor.affiliate_tag)
      throw new Error(vendor.id + ": review site-wide commission disclosures before enabling affiliate links");
  }
  for (const offer of data.offers) {
    checkProduct(offer.vendor_id, offer.url);
    if (offer.coa_url && (!offer.coa_url.startsWith("https://") || offer.coa_url === offer.url))
      throw new Error(offer.id + ": expected separate HTTPS certificate");
    if (!Intl.supportedValuesOf("currency").includes(offer.currency) ||
        new Intl.NumberFormat("en", { style: "currency", currency: offer.currency })
          .resolvedOptions().maximumFractionDigits !== 2)
      throw new Error(offer.id + ": currency must use cents");
    const identity = JSON.stringify([offer.vendor_id, offer.compound_id, offer.vial_mg, offer.currency, offer.url]);
    if (seen.has(identity)) throw new Error("Duplicate listing " + offer.id);
    seen.add(identity);
  }
}

// Reviewed exports must declare their own observation dates and stock status.
// Only a complete single-vendor snapshot may replace that vendor's prior rows.
export function importSnapshot(current: SnapshotData, vendorId: string, input: unknown) {
  feedFor(vendorId);
  if (!input || typeof input !== "object" || !("vendor" in input) || !("offers" in input))
    throw new Error("Expected a vendor and offers");
  const snapshot = parseData({
    vendors: [input.vendor], offers: input.offers,
    compounds: [], sources: [], dose_rows: [], reconstitution: [], comparisons: [], jurisdictions: [],
  }, "feed");
  if (snapshot.vendors[0].id !== vendorId || !snapshot.offers.length ||
      snapshot.offers.some(o => o.vendor_id !== vendorId))
    throw new Error("Empty or mismatched vendor snapshot");
  checkPriceSources(snapshot);
  return {
    vendors: [...current.vendors.filter(v => v.id !== vendorId), ...snapshot.vendors],
    offers: [...current.offers.filter(o => o.vendor_id !== vendorId), ...snapshot.offers],
  };
}

export function applyOverrides(offers: Offer[], changes: unknown) {
  if (!Array.isArray(changes)) throw new Error("Expected an override array");
  const byId = new Map(offers.map(o => [o.id, o]));
  const edited = new Set<string>();
  for (const patch of changes) {
    const base = byId.get(patch?.id);
    if (!base || edited.has(base.id)) throw new Error("Unknown or repeated override " + patch?.id);
    const allowed = ["id", "coa_url", "price_cents", "in_stock", "last_checked_at"];
    if (Object.keys(patch).some(k => !allowed.includes(k)) || !patch.last_checked_at)
      throw new Error(base.id + ": invalid override or missing observation time");
    edited.add(base.id);
    // A refresh must never extend the life of a manually verified price.
    const checked = Date.parse(base.last_checked_at) < Date.parse(patch.last_checked_at)
      ? base.last_checked_at : patch.last_checked_at;
    byId.set(base.id, { ...base, ...patch, last_checked_at: checked });
  }
  return offers.map(o => byId.get(o.id)!);
}
