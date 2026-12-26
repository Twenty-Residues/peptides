import assert from "node:assert/strict";
import { test } from "node:test";
import { historySnapshot } from "../components/EvidenceHistory";
import { resolveTimeline, timelines } from "./evidence-timeline";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides } from "./peptides";

test("all 32 timelines retain their editorial archives", () => {
  const expected: Record<string, string[]> = {
    "ll-37": ["2021", "2023"],
    tirzepatide: ["2022", "2024", "2026-08", "2026-08"],
    liraglutide: ["2015", "2016", "2017", "2026-02"],
    cagrilintide: ["2021", "2025", "2026-12"],
    afamelanotide: ["2015", "2024-08"],
    tesamorelin: ["2024-02", "2025-03"],
    retatrutide: ["2023-06", "2026-09", "2026-10", "2026-11"],
    bremelanotide: ["2019-11", "2019-11", "2026-10"],
    "bpc-157": ["2021", "2026-02-27", "2026-07-23", "2026-10"],
    "aod-9604": ["2000", "2013"],
    "cjc-1295": ["2006", "2006"],
    epithalon: ["2002", "2003", "2026"],
    kpv: ["2003", "2008", "2017"],
    selank: ["2008", "2017"],
    semax: ["2006", "2018"],
    semaglutide: ["2021", "2022", "2023", "2026-05"],
    "thymosin-alpha-1": ["2013", "2025-01-15", "2025-05-30"],
    ipamorelin: ["1999", "2014", "2023-09-29"],
    sermorelin: ["1997", "1999", "2013-03-04"],
    "ghrp-2": ["1995", "1997", "2013", "2023-09-29"],
    "ghrp-6": ["1995-05", "1995-10", "2023-09-29", "2026-07-16"],
    hexarelin: ["1999", "2002-03", "2002-07"],
    "thymosin-beta-4": ["2010", "2015", "2026-08-28"],
    "mots-c": ["2015", "2018", "2026-04-01"],
    "ghk-cu": ["2006", "2026-02-27"],
    "tb-500": ["2024", "2026-03-23", "2026-07-23"],
    "melanotan-ii": ["1996", "2000", "2013", "2026-02-27"],
    dihexa: ["2013", "2014", "2021", "2021", "2025", "2025-12-12"],
    "ss-31": ["2013", "2021", "2023", "2025", "2026-04-15"],
    humanin: ["2001", "2009", "2020", "2021"],
    dsip: ["1977", "1987", "1992", "2006"],
    kisspeptin: ["2005", "2009", "2017", "2022", "2025-11-04"],
  };
  for (const p of peptides) {
    const { html, date } = historySnapshot(p)!;
    assert.ok(html.includes("Entry updated") && p.changelog!.some(n => n.date === date));
    assert.ok(html.includes("data-timeline"), p.slug);
    assert.deepEqual(resolveTimeline(p)?.map(e => e.date), expected[p.slug]);
    assert.doesNotMatch(html, /<script|onclick/);
  }
});

test("LL-37 links the archive to the correction and keeps ILP100 outside the evidence", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { default: Page, getServerSideProps } = await import("../pages/peptides/[slug]");
  const { IncomingMessage, ServerResponse } = await import("node:http");
  const { Socket } = await import("node:net");
  const req = Object.assign(new IncomingMessage(new Socket()), { cookies: {} });
  const result = await getServerSideProps({
    params: { slug: "ll-37" }, query: {}, resolvedUrl: "/peptides/ll-37", req, res: new ServerResponse(req),
  });
  assert.ok(result.props);
  const { history } = result.props;
  assert.ok(history?.correction);
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider,
    { value: {} as NonNullable<React.ContextType<typeof AppRouterContext>> }, createElement(Page, result.props)));
  assert.match(html, /id="evidence-history"/);
  assert.match(html, /2026-12-15<\/span>[^<]*withdrawn on December 20\.<a [^>]*href="#evidence-history">See correction from 2026-12-20<\/a>/);
  assert.match(history.html, /Different intervention.*href="https:\/\/clinicaltrials.gov\/study\/NCT05608187">Excluded study NCT05608187<\/a>/);
  const list = history.html.match(/<ol data-timeline.*?<\/ol>/)?.[0];
  assert.ok(list);
  assert.doesNotMatch(list, /ILP100|NCT05608187/);
  assert.match(list, /no significant improvement.*later analysis.*needs confirmation/);
  assert.match(list, /granulation tissue.*cannot establish whether more wounds closed/);
  const p = getPeptide("ll-37")!;
  const next = { ...p, claims: [...p.claims].reverse() };
  const refs = monographReferences(next);
  assert.doesNotMatch(JSON.stringify(refs), /ILP100|NCT05608187/);
  assert.deepEqual(resolveTimeline(next)!.map(e => refs[e.citations[0] - 1].href), [
    "https://pubmed.ncbi.nlm.nih.gov/34687253/", "https://pubmed.ncbi.nlm.nih.gov/37480520/",
  ]);
});

test("E2C3 distinguishes first results from first registration after citation reordering", () => {
  for (const [slug, ids] of Object.entries({
    "thymosin-beta-4": ["20536472", "26056426", "NCT03937882"],
    "mots-c": ["25738459", "29593067", "NCT07505745"],
    "ghk-cu": ["16847171", "NCT07437586"],
    "tb-500": ["38382158", "NCT07487363", "42542926"],
    "melanotan-ii": ["8637402", "11018622", "23537392", "NCT07437560"],
  })) {
    const p = getPeptide(slug)!;
    const next = { ...p, claims: [...p.claims].reverse(), safety: [...p.safety!].reverse() };
    const refs = monographReferences(next);
    const rows = resolveTimeline(next)!;
    assert.deepEqual(rows.map(r => refs[r.citations[0] - 1].href.split("/").filter(Boolean).at(-1)), ids);
    assert.ok(rows.every(r => r.excerpt || r.safetyExcerpt));
    const results = slug === "thymosin-beta-4";
    const registry = rows.filter(r => r.kind.startsWith("Registry"));
    assert.equal(registry.length, 1);
    const [last] = registry;
    assert.equal(last.kind, results ? "Registry results" : "Registry posting");
    if (results) assert.match(last.title, /ARISE-3 results first posted/);
    else assert.match(last.text, /At editorial review, the registry had no posted results/);
    const kind = results ? "Registry posting" : "Registry results";
    assert.throws(() => resolveTimeline(p, rows.map(r => r === last ? { ...last, kind } : r)), /registry event/);
  }
});

test("E2C2 follows exact sources after reordering and keeps diagnostic limits", () => {
  const fda = "certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks";
  for (const [slug, ids] of Object.entries({
    ipamorelin: ["10496658", "25331030", fda],
    sermorelin: ["9005976", "18031173", "2013-04827.htm"],
    "ghrp-2": ["7559885", "9390009", "23079545", fda],
    "ghrp-6": ["7617137", "7581965", fda, "42462342"],
    hexarelin: ["10469018", "11888836", "12144941"],
  })) {
    const p = getPeptide(slug)!;
    const next = { ...p, claims: [...p.claims].reverse(), safety: [...p.safety!].reverse() };
    const refs = monographReferences(next);
    const rows = resolveTimeline(next)!;
    assert.deepEqual(rows.map(r => refs[r.citations[0] - 1].href.split("/").filter(Boolean).at(-1)), ids);
    assert.ok(rows.every(r => r.excerpt || r.safetyExcerpt));
  }
  const html = (slug: string) => historySnapshot(getPeptide(slug)!)!.html;
  assert.match(html("sermorelin"), /2013-03-04.*June 18, 2009.*neither safety nor effectiveness/);
  assert.match(html("ghrp-2"), /cannot establish a treatment benefit.*injectable and nasal use/);
  assert.match(html("hexarelin"), /90 minutes.*cannot establish whether hexarelin improved recovery/);
});

test("FDA listing dates require a matching compound-specific safety passage", () => {
  const p = getPeptide("ghrp-6")!;
  const rows = timelines[p.slug]!;
  const listing = rows.find(r => r.kind === "FDA 503B listing")!;
  assert.throws(() => resolveTimeline(p, [rows[0], { ...listing, kind: "Clinical trial" }]), /FDA listing/);
  assert.throws(() => resolveTimeline(p, [rows[0], timelines.ipamorelin!.at(-1)!]), /safety support/);
  assert.throws(() => resolveTimeline(p, [rows[0], { ...listing, safetyExcerpt: undefined }]), /FDA listing/);
});

test("affected papers retain their own notices, even when sources move", () => {
  const p = getPeptide("dihexa")!;
  const next = { ...p, claims: [...p.claims].reverse() };
  const refs = monographReferences(next);
  const rows = resolveTimeline(next)!;
  assert.deepEqual(rows.map(r => r.warning), [true, true, true, false, true, false]);
  assert.deepEqual(rows.map(r => r.citations.map(n => refs[n - 1].href.split("/").at(-2))), [
    ["23055539", "34551989"], ["40312093"], ["34551989"], ["34827486"], ["40312093"], ["41393340"],
  ]);
  const bad = timelines.dihexa!.map(e => e.action === "concern" ? { ...e, target: "25187433" as const } : e);
  assert.throws(() => resolveTimeline(p, bad), /notice target/);
});

test("ETASS points forward to TESTS and the correction stays with TESTS", () => {
  const p = getPeptide("thymosin-alpha-1")!;
  const rows = resolveTimeline(p)!;
  assert.equal(rows[0].replacedBy, rows[1].source);
  assert.equal(rows[2].target, rows[1].source);
  assert.ok(rows[1].citations.includes(rows[2].citations[0]));
  assert.throws(() => resolveTimeline(p, timelines[p.slug]!.slice(1)), /history links/);
});

test("invalid ordering, duplicate sources, stale reviews and unsupported findings fail", () => {
  const p = getPeptide("semaglutide")!;
  const rows = timelines.semaglutide!;
  assert.throws(() => resolveTimeline(p, [...rows].reverse()), /date/);
  assert.throws(() => resolveTimeline(p, [...rows, rows[0]]), /duplicate/);
  assert.throws(() => resolveTimeline({ ...p, reviewed: "2026-12-20" }), /review/);
  assert.throws(() => resolveTimeline({ ...p, claims: p.claims.map(c => ({ ...c, text: "" })) }), /support/);
});

test("E2C4 keeps distinct papers, species and comparators after reference reordering", () => {
  for (const [slug, ids] of Object.entries({
    "aod-9604": ["11146367", "jem157w"],
    "cjc-1295": ["16352683", "17018654"],
    epithalon: ["12195242", "12937682", "42884164"],
    kpv: ["12750433", "18061177", "28143741"],
    selank: ["18454096", "28280289"],
    semax: ["16996037", "29798983"],
  })) {
    const p = getPeptide(slug)!;
    const next = { ...p, claims: [...p.claims].reverse(), safety: [...p.safety!].reverse() };
    const refs = monographReferences(next);
    const rows = resolveTimeline(next)!;
    assert.deepEqual(rows.map(r => refs[r.citations[0] - 1].href.split("/").filter(Boolean).at(-1)), ids);
    assert.ok(rows.every(r => r.excerpt || r.safetyExcerpt));
    assert.match(historySnapshot(p)!.html, /aria-label="Selected publications"/);
  }
  assert.ok(timelines.kpv!.every(e => e.title.includes("mice")));
  assert.match(timelines.selank![0].title, /medazepam in 62 patients/);
  assert.match(timelines.selank![1].title, /diazepam in rats/);
  const p = getPeptide("aod-9604")!;
  const safety = p.safety!.filter(r => r.source?.href !== "https://doi.org/10.4021/jem157w");
  assert.throws(() => resolveTimeline({ ...p, safety }), /missing source|safety support/);
});

test("E2B citations follow source identity across same-month studies and reordered records", () => {
  for (const [slug, ids] of Object.entries({
    retatrutide: ["37366315", "42814954", "42904878", "43001755"],
    bremelanotide: ["PMC6819021", "31599847", "210557s005lbl.pdf"],
    "bpc-157": ["34324435", "NCT07437547", "42542926", "42885452"],
  })) {
    const p = getPeptide(slug)!;
    const next = { ...p, claims: [...p.claims].reverse(), safety: [...p.safety!].reverse() };
    const refs = monographReferences(next);
    const rows = resolveTimeline(next)!;
    assert.deepEqual(rows.map(r => refs[r.citations[0] - 1].href.split("/").filter(Boolean).at(-1)), ids);
    if (slug !== "retatrutide") {
      assert.throws(() => resolveTimeline({ ...next, safety: next.safety.map(r => ({ ...r, text: "" })) }), /safety support/);
    }
  }
});

test("registry posting remains distinct from the editorial status check", () => {
  const p = getPeptide("bpc-157")!;
  const history = historySnapshot(p)!;
  assert.equal(history.date, "2026-12-20");
  assert.match(history.html, /2026-02-27.*Registry posting.*first listed.*no posted results/);
  assert.doesNotMatch(history.html, /began recruiting|started recruiting/);
});

test("E2C1 keeps trials and product-specific label revisions distinct after reordering", () => {
  for (const [slug, ids] of Object.entries({
    tirzepatide: ["35658024", "38078870", "217806Orig1s041correctedlbl.pdf", "215866s044s045lbl.pdf"],
    liraglutide: ["26132939", "27295427", "28237263", "206321Orig1s024lbl.pdf"],
    cagrilintide: ["34798060", "40544433", "drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e"],
    afamelanotide: ["26132941", "210797s007lbl.pdf"],
    tesamorelin: ["022505s018lbl.pdf", "022505s020lbl.pdf"],
  })) {
    const p = getPeptide(slug)!;
    const next = { ...p, claims: [...p.claims].reverse(), safety: [...p.safety!].reverse() };
    const refs = monographReferences(next);
    const rows = resolveTimeline(next)!;
    assert.deepEqual(rows.map(r => refs[r.citations[0] - 1].href.split("/").filter(Boolean).at(-1)), ids);
    for (const row of rows) {
      assert.ok(row.excerpt || row.safetyExcerpt);
      if (row.kind === "US label revision") assert.match(row.date, /^\d{4}-\d{2}$/);
    }
  }
});

test("E2C1 preserves limitations on attribution, follow-up and formulation", () => {
  const html = (slug: string) => historySnapshot(getPeptide(slug)!)!.html;
  assert.match(html("cagrilintide"), /alone.*26 weeks.*combination.*68 weeks.*cannot isolate/);
  assert.match(html("liraglutide"), /160 weeks.*withdrew.*later outcomes unknown/);
  assert.match(html("afamelanotide"), /anaphylaxis after approval.*cannot establish how often/);
  assert.match(html("tesamorelin"), /SV and blood glucose.*WR and SV.*contraindication/);
  const p = getPeptide("tesamorelin")!;
  const safety = p.safety!.filter(r => !r.text.includes("Pregnancy is a contraindication"));
  assert.throws(() => resolveTimeline({ ...p, safety }), /safety support/);
});
