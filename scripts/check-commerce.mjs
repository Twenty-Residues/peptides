#!/usr/bin/env node
/**
 * Keep promotions, tracking parameters and preparation instructions out of
 * editorial copy. Only the structured comparison surface publishes offers.
 *
 * Peptides.info is a neutral reference. FDA's August 2026 warning letters
 * cited "peptide guides" and "peptide calculators" sold alongside products
 * as evidence of human-use intent, so this check is deliberately strict.
 *
 * Scans every git-tracked text file. Structured vendor and offer records are
 * validated separately and are not published by this check.
 *
 * A genuine, non-commercial use of a flagged phrase (FDA's own wording quoted
 * in a news story, say) goes in ALLOW below with the file and the exact text,
 * so every exception is reviewed in a diff.
 *
 *   node scripts/check-commerce.mjs
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const deny = JSON.parse(
  readFileSync(join(root, "scripts/commerce-denylist.json"), "utf8"),
);

const SKIP = new Set([
  "scripts/commerce-denylist.json",
  "scripts/check-commerce.mjs",
  "package-lock.json",
]);
const TEXT = /\.(tsx?|mjs|cjs|js|jsx|json|md|mdx|css|html|svg|txt|ya?ml|xml)$/i;

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Vendor rules apply outside validated records. Language rules apply to published files
 * (src/ and public/), since docs and scripts discuss these words.
 */
const PUBLISHED = /^(?:src|public)\//;

/** [label, regex] pairs. Case-insensitive throughout. */
const VENDOR_RULES = [
  ...deny.domains.map((d) => ["vendor domain", new RegExp(`\\b${esc(d)}\\b`, "i")]),
  ...deny.names.map((n) => ["vendor name", new RegExp(`(?<![\\w-])${esc(n)}(?![\\w-])`, "i")]),
  // Any storefront-shaped peptide domain, listed or not.
  ["peptide storefront domain", /\b[a-z0-9-]*(?:peptide|peptides|pepz|sarms?)[a-z0-9-]*\.(?:com|net|org|co|shop|store|io|us|biz)\b/i],
];

const LANGUAGE_RULES = [
  // Affiliate and tracking links.
  ["tracking parameter", /[?&](?:utm_[a-z]+|ref|aff|affid|aff_id|affiliate|coupon|promo|tag|irclickid|clickid)=/i],
  ["affiliate network", /\b(?:shareasale|clickbank|awin1?|impact\.com|linksynergy|rakuten(?:advertising)?|partnerize|cj\.com|anrdoezrs|dpbolvw|jdoqocy|tkqlhce|kqzyfj|amzn\.to|rstyle\.me|go\.skimresources|refersion|tapfiliate|goaffpro)\b/i],
  ["affiliate path", /https?:\/\/[^\s"')]+\/(?:go|aff|affiliate|recommends|refer|out)\/[^\s"')]*/i],
  // Sales language.
  ["sales language", /\b(?:buy|buying|purchas(?:e|es|ing)|order (?:now|online|today)|shop (?:now|online)|add to cart|in stock|for sale|where to (?:buy|get|order|source)|best (?:place|site|vendor|source)s? (?:to|for)|vendors? (?:list|review|ranking)|trusted (?:vendor|source|supplier)s?|discount|coupon|promo(?:tional)? code|free shipping|price[sd]?|pricing|per vial|wholesale)\b/i],
  ["price", /(?:[$€£]\s?\d|\b\d+(?:\.\d{2})?\s?(?:USD|EUR|GBP)\b)/],
  // Dosing, preparation and protocol instructions.
  ["preparation", /\b(?:reconstitut\w*|bacteriostatic|bac[\s-]?water|peptide calculator|dosage calculator|dosing calculator|draw (?:up|into)|insulin syringe|units? on (?:a|the|an insulin) syringe)\b/i],
  ["protocol language", /\b(?:dosing (?:protocol|schedule|guide|chart)|how (?:much|often) to (?:take|inject|dose)|how to (?:inject|dose|reconstitute|take)|cycle (?:length|on|off)|on[\s/-]cycle|off[\s/-]cycle|(?:peptide|recovery|healing|wolverine) stack|stacking)\b/i],
  ["dose instruction", /\b(?:inject|take|administer|dose)\s+\d+(?:\.\d+)?\s?(?:mcg|µg|mg|iu|units?)\b/i],
];

/**
 * Reviewed exceptions: [file, exact text that may contain a flagged phrase].
 * A finding is allowed only if the flagged line contains that exact text.
 */
const ALLOW = [
  // FDA's stated reasoning, quoted from its August 2026 warning letters.
  ["src/lib/news.ts", "It cites the sale of bacteriostatic water alongside a 'peptide guide' and 'peptide calculator.'"],
  // The name of a federal charge, quoted from DOJ.
  ["src/lib/news.ts", "selling counterfeit drugs and holding counterfeit drugs for sale"],
  // DOJ's description of a counterfeit scheme.
  ["src/lib/news.ts", "and sold it at reduced prices to distributors in the United States"],
  // A restitution amount and money judgment in a DOJ sentencing.
  ["src/lib/news.ts", "Both defendants were ordered to pay $78,317.52 in restitution"],
  // The open-question idiom "what does X buy a molecule".
  ["src/lib/peptides.ts", "What does a C-terminal acid buy a molecule besides a label?"],
  // Therapy map cost paragraph: explains why prices are kept away from tiers (editor-approved 2026-12-21).
  ["src/app/map/page.tsx", "The price tables are kept away from the tier badges, deliberately."],
  ["src/app/map/page.tsx", "seller&apos;s figure for contents we cannot verify. A price sitting"],
  ["src/app/map/page.tsx", 'href="/prices"'],
  ["src/app/map/page.tsx", "and its own disclosure, once enough sellers publish both a price"],
  // Terms page: disclaims seller prices (editor-approved 2026-12-21).
  ["src/app/terms/page.tsx", "placement. The order of a price table is price per milligram, never"],
  ["src/app/terms/page.tsx", "Prices are the seller&apos;s figures"],
  ["src/app/terms/page.tsx", "Price tables republish what a seller advertises for a labeled vial,"],
  // Privacy page: names the price tables where vendor clicks are counted.
  ["src/app/privacy/page.tsx", "On the price tables, Vercel Web Analytics counts outbound vendor"],
];

const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((f) => f && TEXT.test(f) && !SKIP.has(f));

// Permit the neutral term in the matrix and its internal links. Still scan
// the remainder of each line for calls to purchase and all other rules.
const MATRIX = "src/pages/prices/[[...compound]].tsx";
function editorialLine(file, line) {
  if (file === "src/app/page.tsx") return line.replace('href="/prices"', "");
  if (file === MATRIX) return line.replace(/\bprices?\b/gi, "");
  if (file === "src/pages/compare/[slug].tsx" || file === "src/app/sitemap.ts" || file === "src/pages/peptides/[slug].tsx")
    return line.replaceAll("/prices", "").replace("Compare {p.name} prices per mg", "");
  return line;
}

const findings = [];
for (const f of files) {
  let content = readFileSync(join(root, f), "utf8");
  if (f === "data/records.json") {
    const records = JSON.parse(content);
    delete records.vendors;
    delete records.offers;
    content = JSON.stringify(records, null, 2);
  }
  const lines = content.split("\n");
  lines.forEach((line, i) => {
    const rules = PUBLISHED.test(f) ? [...VENDOR_RULES, ...LANGUAGE_RULES] : VENDOR_RULES;
    for (const [label, re] of rules) {
      const m = (label === "sales language" ? editorialLine(f, line) : line).match(re);
      if (!m) continue;
      if (ALLOW.some(([af, text]) => af === f && line.includes(text))) continue;
      findings.push(`${f}:${i + 1}  [${label}]  "${m[0]}"`);
    }
  });
}

if (findings.length) {
  console.error("\n✗ Commerce check failed:\n");
  for (const x of findings) console.error("  " + x);
  console.error(
    `\n${findings.length} finding(s). Keep vendor data in reviewed records and promotional copy off the site.\n` +
      "Remove the text, or, if it is a quoted record, add a reviewed exception to ALLOW in scripts/check-commerce.mjs.\n",
  );
  process.exit(1);
}
console.log(`✓ Commerce check — ${files.length} files, ${VENDOR_RULES.length + LANGUAGE_RULES.length} rules, no findings.`);
