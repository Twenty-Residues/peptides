# Full copy: six highest-traffic pages

The repo has no analytics, so these six are inferred from the reader the brief describes (arriving from searches like "bpc-157 before and after"): the home page, then BPC-157, TB-500, semaglutide, tirzepatide and retatrutide. Swap any of them for real traffic data; every monograph renders the same way, so `npx tsx` against `src/lib/peptides.ts` reproduces any page.

The monograph sections below are generated from the shipped data, so they match the code on this branch word for word. Bracketed italics mark text the page fills in at request time.

---

## Home

`/`

**Eyebrow:** Peptides, straight.

# Every peptide, graded by how well it's proven.

Plain-language monographs on 28 research peptides. Each claim carries an evidence tier and a citation to a fixed record, so you can see where the evidence is settled and where it stops.

*[Search: "Search a peptide, brand, or goal"]*

Start with: Semaglutide, BPC-157, Tirzepatide, GHK-Cu

| Independent by design | *[67]* claims, each tiered | *[85]* fixed-record citations |
|---|---|---|
| No products, no affiliate links, no commissions. | Tier 1 is an approval or pivotal trial. Tier 4 is an early signal. Nothing gets promoted. | Every source is a PMID, DOI, or drug label. Never a search query. |

### Browse by goal  *(right-aligned link: Therapy map →)*

Start with the question, not the chemical name. The therapy map lays out every goal with its evidence and what getting each peptide legally involves.

**[Open the therapy map]** *(button)*

| Tile | Blurb |
|---|---|
| Weight & metabolism | Approved GLP-1 drugs, late-stage candidates, and the fragments that chase them. |
| Growth hormone axis | GHRH analogs and secretagogues that raise GH and IGF-1. |
| Repair & recovery | Repair claims rest mostly on animal data; the human trials are few. |
| Skin | The one cosmetic peptide here with controlled human skin trials. |
| Mind & mood | Nootropics and anxiolytics; the clinical data are mostly Russian and unreplicated. |
| Immune | Two entries, both tested in people; neither is FDA-approved. |
| Longevity | Mitochondrial and telomere peptides; the human evidence is associative or unreplicated. |
| Sexual health & pigmentation | Melanocortin agonists: two FDA-approved, one never approved. |

Each tile ends with its count: *[n]* entries →

Proposed, not shipped (needs an editor's sign-off, see open questions):

- Skin: "One entry. Most cosmetic peptides are sold on label claims that no controlled trial has tested. [NEW CLAIM — VERIFY]"
- Immune: "Two entries. Few immune peptides have reached controlled human trials; these two have. [NEW CLAIM — VERIFY]"

### Latest  *(link: All news →)*

What's documented, what isn't, and what would change it. No verdicts, no ads.

### Start with these six  *(link: All 28 peptides →)*

They span the range, from FDA-approved to no completed human efficacy trial. Or see all of them side by side.

*[Compare vial costs per mg → — renders only if `records.offers` is non-empty; it is empty today. See open question 1.]*

Cards show: name, tier badge, class, deck, and the footer "Status: *[status]* · *[n]* references", plus the badge-vs-status line where they disagree.

### How to read a badge

Every claim on the site carries one of four tiers. The badge on an entry shows the strongest tier any of its claims reaches, so you know the ceiling before you read a word.

**[Read the full Standard]** *(button)*

- T1 Established — Approved, or proven in a pivotal human trial.
- T2 Clinical — Tested in people, but not yet at pivotal scale.
- T3 Preclinical — Shown in animals or cells, not yet in people.
- T4 Emerging — Early signals and theory. The frontier.

*(Tier legend unchanged: it reads from the methodology definitions, which this pass does not touch. See the tier memo.)*

---

## BPC-157

`/peptides/bpc-157`

**Eyebrow:** Synthetic pentadecapeptide (gastric-derived)

# BPC-157  `T3 Preclinical`

Also known as Body Protection Compound-157

**Deck:** Rodent studies, mostly from one lab; no completed human efficacy trial.

| Cited sources | Claims with human data | Best evidence | Regulatory status |
|---|---|---|---|
| 2 | 0 of 2 | Tier 3 · Preclinical | *(region · status, from the regional record)* |

*Counts describe the claims on this page, not the size or quality of the research behind them. Compare entries by tier, not by count.*

No completed placebo-controlled human efficacy trial exists. The healing evidence is from animal models of tendon, muscle, and gut-lining repair, and it comes largely from one research group. BPC-157 is a synthetic 15-amino-acid peptide described as a partial sequence of a protein from gastric juice.

[BPC-157 dosage in research →](/bpc-157/dosage)

Tags: repair · gut · investigational

**On this page:** How it works · What it's studied for · Safety · Regulatory status · FAQ · Open questions · References

### How it works

In animal work, BPC-157 appears to promote healing by encouraging new blood vessel growth and modulating growth factor and nitric oxide signaling at injury sites. The parent 'Body Protection Compound' protein is not well characterized in protein databases, so the peptide is best described as a synthetic fragment.

Sequence: `GEPPPGKPADDAGLV`  
A 15-residue synthetic peptide (note the three consecutive prolines). No UniProt entry exists for the isolated peptide, so the sequence is secondary-sourced – not letter-verified against a primary database.

> **The same terms apply to every entry.**  
> Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.

### What it's studied for

One claim per card, each with its own tier and source. Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work; Tier 4 is early signals and theory.

- `T3 Preclinical` Accelerated tendon, muscle, and gut-lining healing in rodent injury models.  
  Source: Chang et al., 2011 (J Appl Physiol) – via PMC
- `T4 Emerging` No completed placebo-controlled human efficacy trial; the first Phase 2 RCT is only recently registered.  
  Source: Safety of intravenous BPC-157 in humans (PubMed)

### Safety & limitations

No long-term human safety data exist; the only human exposure of note is a two-person intravenous safety pilot. Because supply is gray-market, identity and purity are not assured.  
Source: Safety of intravenous BPC-157 in humans (PubMed)

### Regulatory status by region

*(Region selector, status and checked date come from the regional record.)*

Medicine authorizations cover specific products and uses. They do not extend to research-grade material or establish local availability, possession or import rules.

**Regulatory history across markets**  
Not approved for human use in any major jurisdiction. A Phase 2 trial for acute hamstring injury and a Phase 1 trial after rotator-cuff repair are registered; neither has results yet.  
Source: Safety of intravenous BPC-157 in humans (PubMed)

### Frequently asked

**Does BPC-157 heal injuries in people?**  
That hasn't been shown. The healing evidence is from rodent and in-vitro studies, mostly from a single research group. No completed placebo-controlled human efficacy trial exists yet.

### Open questions

01. Fifteen years of rodent studies, mostly from one laboratory. Is that a warning sign, or just what happens when nobody else is funded to look?
02. No controlled trial in injured people has reported results. What has stood in the way: cost, regulation, or the lack of a sponsor with something to gain?
03. A Phase 2 hamstring trial is now registered. If it misses, does the community update? If it hits, do the skeptics?

We don't answer these. Settle them wherever you argue, and send us the strongest case from either camp.

### Footer

Found a newer record, or a misread one? [Report a correction](mailto:corrections@peptides.info). Past changes are logged below.

---

## TB-500

`/peptides/tb-500`

**Eyebrow:** Synthetic actin-binding fragment of thymosin β4

# TB-500  `T3 Preclinical`

Also known as Thymosin β4 fragment

**Deck:** A seven-residue fragment; most cited healing data used the full protein.

| Cited sources | Claims with human data | Best evidence | Regulatory status |
|---|---|---|---|
| 4 | 0 of 3 | Tier 3 · Preclinical | *(region · status, from the regional record)* |

*Counts describe the claims on this page, not the size or quality of the research behind them. Compare entries by tier, not by count.*

No human trial has tested the fragment itself for recovery or injury, and most of the cited healing research used the full 43-amino-acid thymosin β4 protein instead. TB-500 is a short synthetic peptide (Ac-LKKTETQ) copied from that protein’s actin-binding motif, a distinction the recovery marketing tends to blur.

[TB-500 dosage in research →](/tb-500/dosage)

Tags: repair · angiogenesis · investigational

**On this page:** How it works · What it's studied for · Safety · Regulatory status · FAQ · Open questions · References

### How it works

The LKKTET motif in thymosin β4 binds actin and is linked to cell migration, new blood-vessel formation, and wound repair. TB-500 isolates that motif as a small peptide, but it is chemically distinct from the full protein and behaves differently in the body.

Sequence: `Ac-LKKTETQ`  
A synthetic ~7-residue N-acetylated fragment of thymosin β4 (full protein: 43 residues, UniProt P62328). TB-500 and native thymosin β4 are not interchangeable.

> **Read the claims below with this in mind.**  
> Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.

### What it's studied for

One claim per card, each with its own tier and source. Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work; Tier 4 is early signals and theory.

- `T4 Emerging` The first registered randomized trial of the fragment itself, a Phase 1/2 study of cardiovascular biomarkers in stable atherosclerotic disease, was posted in 2026 and is recruiting. It has no results and does not test recovery or injury.  
  Source: ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)
- `T3 Preclinical` Full-length thymosin β4 promotes cell migration and angiogenesis in vitro and in animal wound models.  
  Source: Goldstein et al., 2005 (Ann N Y Acad Sci)
- `T4 Emerging` No human clinical trial has tested the TB-500 fragment itself for recovery or injury.  
  Source: Goldstein et al., 2012 (Expert Opin Biol Ther)

### Safety & limitations

No human safety data exist for the fragment. Its angiogenesis-promoting activity is a theoretical concern that has not been characterized in people.  
Source: Goldstein et al., 2005 (Ann N Y Acad Sci)

### Regulatory status by region

*(Region selector, status and checked date come from the regional record.)*

Medicine authorizations cover specific products and uses. They do not extend to research-grade material or establish local availability, possession or import rules.

**Regulatory history across markets**  
Not approved for human use. (Full-length thymosin β4 has been studied clinically for eye conditions, but that is the whole protein, not the TB-500 fragment.)  
Source: UniProt – thymosin β4 (P62328)

### Frequently asked

**Is TB-500 the same as thymosin β4?**  
No. TB-500 is a small synthetic fragment (Ac-LKKTETQ); thymosin β4 is the full 43-amino-acid protein. Most healing studies used the full protein, so their results don't automatically apply to TB-500.

### Open questions

01. Most cited 'TB-500' research used full-length thymosin β4, a 43-residue protein, not this seven-residue fragment, and nobody has published the test. Does the fragment keep the activity?
02. If the fragment turns out to be inert, what explains the volume of positive user reports? If it turns out to be active, why did no company develop it?

We don't answer these. The record cannot yet, and we will not guess. Send us the strongest argument either way.

### Footer

Does a tier or a citation here look wrong? [Report a correction](mailto:corrections@peptides.info), and we will log the fix below.

---

## Semaglutide

`/peptides/semaglutide`

**Eyebrow:** GLP-1 receptor agonist

# Semaglutide  `T1 Established`

Also known as Ozempic, Wegovy, Rybelsus

**Deck:** FDA-approved for four indications; ~14.9% mean weight loss in STEP 1.

| Cited sources | Claims with human data | Best evidence | Regulatory status |
|---|---|---|---|
| 6 | 2 of 2 | Tier 1 · Established | *(region · status, from the regional record)* |

*Counts describe the claims on this page, not the size or quality of the research behind them. Compare entries by tier, not by count.*

FDA-approved for type 2 diabetes, chronic weight management, cardiovascular risk reduction and a form of fatty liver disease (MASH), with some of the largest randomized outcome data of any peptide in this catalog. A long-acting GLP-1 analog, it turns down appetite and slows gastric emptying.

[Semaglutide dosage in research →](/semaglutide/dosage)

Tags: metabolic · GLP-1 · approved

**On this page:** How it works · What it's studied for · Safety · Regulatory status · FAQ · Open questions · References

### How it works

Semaglutide mimics GLP-1, a gut hormone released after eating. It boosts glucose-dependent insulin release, slows how fast the stomach empties, and acts on appetite centers in the hypothalamus – so you feel full sooner and stay full longer. A fatty-acid chain lets it bind albumin in the blood, stretching its action to about a week per dose.

Sequence: `GLP-1(7-37) backbone with Aib8, Arg34, and a C18 di-acid on Lys26`  
A modified analog of human GLP-1, not a natural sequence: Aib at position 8 resists DPP-4, and the acylation on Lys26 binds albumin for a ~1-week half-life. Not cleanly representable as plain one-letter code.

> **Before the evidence, the ground rules.**  
> Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.

### What it's studied for

One claim per card, each with its own tier and source. Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work; Tier 4 is early signals and theory.

- `T1 Established` Produced ~14.9% mean body-weight loss vs ~2.4% on placebo over 68 weeks in adults with obesity (STEP 1).  
  Source: Wilding et al., 2021 (NEJM, STEP 1)
- `T1 Established` Cut major adverse cardiovascular events by ~20% in patients with cardiovascular disease and obesity but not diabetes (SELECT).  
  Source: Lincoff et al., 2023 (NEJM, SELECT)

### Safety & limitations

Most common effects are gastrointestinal – nausea, vomiting, diarrhea – usually easing over time. The label carries a boxed warning for thyroid C-cell tumors (seen in rodents) and contraindicates use with a personal or family history of medullary thyroid carcinoma or MEN 2.  
Source: FDA label – Wegovy (accessdata)

### Regulatory status by region

*(Region selector, status and checked date come from the regional record.)*

Medicine authorizations cover specific products and uses. They do not extend to research-grade material or establish local availability, possession or import rules.

**Regulatory history across markets**  
FDA-approved: Ozempic injection (type 2 diabetes, 2017); oral semaglutide for type 2 diabetes (2019 as Rybelsus, now labeled Ozempic tablets; cardiovascular risk reduction added 2025, a higher maintenance dose in 2026); Wegovy injection (chronic weight management, 2021; cardiovascular risk reduction, 2024; noncirrhotic MASH with F2–F3 fibrosis under accelerated approval, 2025; a higher dose, 2026); and Wegovy tablets (chronic weight management, 2025).  
Source: FDA label – Wegovy injection and tablets, 2026 (accessdata)

### Frequently asked

**Is semaglutide the same as Ozempic and Wegovy?**  
Yes – those are brand names for semaglutide at different doses and indications. Ozempic (an injection, and tablets formerly sold as Rybelsus) is for type 2 diabetes; Wegovy (an injection or tablets) is for weight management, and the injection is also approved for cardiovascular risk reduction and MASH.

**Does the weight come back if you stop?**  
Trials show much of the lost weight tends to return after stopping, because the appetite effects depend on continued dosing. It is studied as an ongoing therapy, not a short course.

### Open questions

01. SELECT showed fewer cardiovascular events in people without diabetes, and the trial was not designed to separate the weight loss from the molecule. How much of the benefit is each?
02. Most of the weight returns after stopping. Is that a failure of the drug, or confirmation that obesity behaves like other chronic conditions that need ongoing treatment?
03. Trial exposure is measured in years; population use will be measured in decades. What would a 20-year signal look like, and who is positioned to see it first?

We don't answer these. Take them to wherever you argue about peptides, and send us the strongest case from either side.

### Footer

Spot an error or a better source? [Report a correction](mailto:corrections@peptides.info). Every change is logged below.

---

## Tirzepatide

`/peptides/tirzepatide`

**Eyebrow:** GIP / GLP-1 dual receptor agonist

# Tirzepatide  `T1 Established`

Also known as Mounjaro, Zepbound

**Deck:** Dual GIP/GLP-1 agonist: ~20.9% mean weight loss on the top dose.

| Cited sources | Claims with human data | Best evidence | Regulatory status |
|---|---|---|---|
| 4 | 1 of 1 | Tier 1 · Established | *(region · status, from the regional record)* |

*Counts describe the claims on this page, not the size or quality of the research behind them. Compare entries by tier, not by count.*

In its pivotal obesity trial, SURMOUNT-1, the top dose produced ~20.9% mean body-weight loss at 72 weeks. A once-weekly agonist at both the GIP and GLP-1 receptors, it is FDA-approved for type 2 diabetes, obesity, obstructive sleep apnea, and cardiovascular risk reduction in type 2 diabetes.

[Tirzepatide dosage in research →](/tirzepatide/dosage)

Tags: metabolic · GLP-1 · GIP · approved

**On this page:** How it works · What it's studied for · Safety · Regulatory status · FAQ · Open questions · References

### How it works

Tirzepatide activates two gut-hormone receptors at once – GIP and GLP-1 – which together improve insulin response, blunt appetite, and slow gastric emptying. Adding GIP to the GLP-1 effect appears to amplify the metabolic response. A C20 fatty-acid chain gives it a ~5-day half-life.

Sequence: `39-residue GIP-based backbone with Aib at positions 2 and 13, a C20 di-acid on Lys20, and a C-terminal amide`  
A synthetic dual agonist containing non-natural residues and acylation – not representable as plain one-letter code.

> **The same terms apply to every entry.**  
> Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.

### What it's studied for

One claim per card, each with its own tier and source. Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work; Tier 4 is early signals and theory.

- `T1 Established` Produced ~20.9% mean body-weight reduction at 72 weeks on the top dose vs ~3.1% on placebo (SURMOUNT-1).  
  Source: Jastreboff et al., 2022 (NEJM, SURMOUNT-1)

### Safety & limitations

Dose-related gastrointestinal effects (nausea, diarrhea, constipation) predominate. It carries the same class boxed warning for thyroid C-cell tumors and the same MTC/MEN 2 contraindication as GLP-1 agonists.  
Source: FDA label – Zepbound (accessdata)

### Regulatory status by region

*(Region selector, status and checked date come from the regional record.)*

Medicine authorizations cover specific products and uses. They do not extend to research-grade material or establish local availability, possession or import rules.

**Regulatory history across markets**  
FDA-approved: Mounjaro (type 2 diabetes, 2022; extended to children 10 and older in 2025; cardiovascular risk reduction in type 2 diabetes at high risk, 2026) and Zepbound (chronic weight management, 2023; moderate-to-severe obstructive sleep apnea in obesity, 2024).  
Source: FDA label – Mounjaro, 2026 (accessdata)

### Frequently asked

**How is tirzepatide different from semaglutide?**  
Semaglutide activates one receptor (GLP-1); tirzepatide activates two (GIP and GLP-1). In trials the dual mechanism has produced larger average weight loss.

### Open questions

01. SURMOUNT-1 reported ~21% mean loss, a figure long associated with bariatric surgery, which has 30 years of follow-up. How many years of drug follow-up would make the comparison fair?
02. Dual agonism beat single agonism on weight, and the head-to-head data cannot yet say why. Is GIP adding efficacy, tolerability, or both?
03. The sleep-apnea approval rests on weight loss improving apnea. Is that a new indication, or the same one measured differently?

We don't answer these. Settle them wherever you argue, and send us the strongest case from either camp.

### Footer

Found a newer record, or a misread one? [Report a correction](mailto:corrections@peptides.info). Past changes are logged below.

---

## Retatrutide

`/peptides/retatrutide`

**Eyebrow:** GIP / GLP-1 / glucagon triple agonist

# Retatrutide  `T1 Established`

Also known as LY3437943

**Deck:** Phase 3 top dose: 25.0% mean weight loss; approved nowhere yet.

| Cited sources | Claims with human data | Best evidence | Regulatory status |
|---|---|---|---|
| 7 | 4 of 5 | Tier 1 · Established | *(region · status, from the regional record)* |

*Counts describe the claims on this page, not the size or quality of the research behind them. Compare entries by tier, not by count.*

***Badge vs. status:*** *Pivotal-trial evidence, but no approval. The badge grades the evidence; the status is the legal record.*

Its first Phase 3 obesity trial is published and it is not approved anywhere: this is late-stage clinical evidence, not a settled therapy. The investigational once-weekly peptide activates three metabolic receptors at once.

[Retatrutide dosage in research →](/retatrutide/dosage)

Tags: metabolic · GLP-1 · GIP · glucagon · investigational

**On this page:** How it works · What it's studied for · Safety · Regulatory status · FAQ · Open questions · References

### How it works

Retatrutide adds glucagon-receptor activity to the GIP + GLP-1 combination. The glucagon arm is thought to raise energy expenditure on top of the appetite and insulin effects of the other two – a three-receptor bet on bigger metabolic swings.

Sequence: `39-residue engineered peptide on a GIP-like backbone, with Aib substitutions and a C20 fatty-diacid side chain on a lysine linker`  
Lilly's published structure (LY3437943). Described rather than spelled out: not letter-verified against a primary sequence database.

> **What this page is, and is not.**  
> Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.

### What it's studied for

One claim per card, each with its own tier and source. Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work; Tier 4 is early signals and theory.

- `T1 Established` Produced 25.0% mean body-weight loss at 80 weeks on the top dose vs 3.9% on placebo (treatment-regimen estimand) in 2,339 adults with obesity without diabetes; it also reduced knee-osteoarthritis pain and sleep-apnea events in prespecified subgroups (TRIUMPH-1, Phase 3).  
  Source: Jastreboff et al., 2026 (NEJM, TRIUMPH-1)
- `T1 Established` Reduced knee-osteoarthritis pain by 1.61 to 1.83 points more than placebo on the 0 to 10 WOMAC pain score at 68 weeks in 445 adults with obesity, with more serious adverse events than placebo (TRIUMPH-4, Phase 3).  
  Source: Schnitzer et al., 2026 (NEJM, TRIUMPH-4)
- `T1 Established` Lowered the apnea-hypopnea index by 8.9 to 15.1 more events per hour than placebo at 80 weeks in 448 adults with type 2 diabetes and moderate-to-severe sleep apnea (TRIUMPH-2-OSA, Phase 3).  
  Source: Grunstein et al., 2026 (NEJM, TRIUMPH sleep apnea)
- `T2 Clinical` 83% of participants lost ≥15% body weight and mean loss reached ~24.2% at 48 weeks on the top dose in a Phase 2 RCT.  
  Source: Jastreboff et al., 2023 (NEJM, Phase 2)
- `T3 Preclinical` Triple agonism at the GLP-1, GIP, and glucagon receptors distinguishes it mechanistically from dual agonists.  
  Source: Structural insights into retatrutide (PMC)

### Safety & limitations

In the Phase 2 trial, adverse events were mostly gastrointestinal and dose-related. The glucagon-receptor activity draws attention to heart rate and glucose, which the Phase 3 program was designed to characterize.  
Source: Jastreboff et al., 2023 (NEJM, Phase 2)

### Regulatory status by region

*(Region selector, status and checked date come from the regional record.)*

Medicine authorizations cover specific products and uses. They do not extend to research-grade material or establish local availability, possession or import rules.

**Regulatory history across markets**  
Not approved anywhere as of December 2026. TRIUMPH-1, the first Phase 3 obesity trial, was published in NEJM in 2026, and Eli Lilly has said it plans to file for approval in Q1 2027.  
Source: ClinicalTrials.gov – TRIUMPH-1 (NCT05929066)

### Frequently asked

**Can I get retatrutide?**  
Not as an approved medicine – it remains investigational. Any material sold as retatrutide outside a clinical trial is unapproved and unverified.

### Open questions

01. Phase 3 reported surgery-level loss and a dropout rate that rises with dose. Is the right dose the one that produces the most loss, or the one most people stay on?
02. The glucagon receptor is the new piece. Glucagon raises energy expenditure and also blood glucose. What does that trade-off look like beyond 80 weeks?
03. This molecule is sold gray-market before any approval exists. Does that pressure speed regulatory review, slow it, or change nothing?

We don't answer these. Argue them wherever you like, then send us the best case for either side.

### Footer

A claim the record does not support? [Report a correction](mailto:corrections@peptides.info). We log every change below.

---

