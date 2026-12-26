/**
 * The review date each study map and timeline was checked against. An entry
 * whose `reviewed` date moves on without its lock fails the build, so the
 * short copy is always re-read along with the monograph.
 */
const DEFAULT_LOCK = "2026-12-21";

const LOCKS: Readonly<Record<string, string>> = {
  semaglutide: "2026-12-25",
  tirzepatide: "2026-12-25",
  liraglutide: "2026-12-25",
  tesamorelin: "2026-12-26",
  bremelanotide: "2026-12-25",
  afamelanotide: "2026-12-25",
  semax: "2026-12-26",
  retatrutide: "2026-12-26",
  cagrilintide: "2026-12-26",
  "thymosin-alpha-1": "2026-12-26",
  sermorelin: "2026-12-25",
  "ghrp-2": "2026-12-26",
  ipamorelin: "2026-12-25",
  "cjc-1295": "2026-12-25",
  "ghrp-6": "2026-12-26",
  hexarelin: "2026-12-26",
  "thymosin-beta-4": "2026-12-26",
  "ll-37": "2026-12-26",
  "ghk-cu": "2026-12-25",
  "melanotan-ii": "2026-12-26",
  "aod-9604": "2026-12-25",
  "mots-c": "2026-12-25",
  dihexa: "2026-12-25",
  kpv: "2026-12-25",
  epithalon: "2026-12-25",
  selank: "2026-12-26",
  "bpc-157": "2026-12-25",
  "tb-500": "2026-12-25",
  "ss-31": "2026-12-26",
  humanin: "2026-12-26",
  dsip: "2026-12-25",
  kisspeptin: "2026-12-26",
};

export function reviewLock(slug: string): string {
  return Object.hasOwn(LOCKS, slug) ? LOCKS[slug] : DEFAULT_LOCK;
}
