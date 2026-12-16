# Tier 1 link audit and catalog priorities

## Production build

The local crawl found **107 canonical content pages** and eight additional category filters. Every page was reachable by following rendered links from home. The longest shortest path was three clicks. The content inventory includes 10 static pages, 28 monographs, 28 study pages, 20 comparisons and 21 news stories.

| Clicks from home | Canonical pages |
| --- | ---: |
| 0 | 1 |
| 1 | 18 |
| 2 | 66 |
| 3 | 22 |
| 4 or more | 0 |
| Unreachable | 0 |

Each monograph links to three distinct peers and explains their connection. The crawl checks all category memberships, both directions of every published comparison, study links, and the visible and structured breadcrumb trails. It found no published offers. Matrix routes and links activate when verified records enter the catalog. The two requested sources still need usable feeds. Dosage FAQs remain deferred until query data is available.

## Local performance sample

Each row is a cold Chromium page at 390 × 844 against the local production server. Script size is the sum of individually gzipped external scripts fetched during the sample. This is a regression check. Production traffic is needed for field measurements.

| Page | LCP in ms | CLS | Script bytes |
| --- | ---: | ---: | ---: |
| Home | 360 | 0 | 145,500 |
| Retatrutide sleep apnea news | 200 | 0 | 146,212 |
| Epithalon monograph | 240 | 0 | 135,327 |
| Semaglutide vs tirzepatide | 252 | 0 | 142,694 |
| Semaglutide study amounts | 288 | 0 | 140,915 |

## Next ten compounds to instrument

These are editorial priorities for source review. No query volumes or vendor counts were available. Priority goes to candidates that could connect small categories, add a missing comparator or allow a direct trial comparison. Review the cited trial or regulator record before entering any new claim. Pair publication still requires two documented shared questions and a meaningful difference.

| Rank | Candidate | First research question | Starting record |
| ---: | --- | --- | --- |
| 1 | Setmelanotide | How does MC4R targeting connect the three melanocortin entries to weight research, and which populations were studied? | [EMA Imcivree](https://www.ema.europa.eu/en/medicines/human/EPAR/imcivree) |
| 2 | Pramlintide | Which meal-related endpoints could distinguish it from cagrilintide, the only current amylin analog? | [Drugs@FDA application 021332](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=021332) |
| 3 | Teduglutide | What human intestinal adaptation outcomes could add context to the preclinical gut research on KPV? | [EMA Revestive](https://www.ema.europa.eu/en/medicines/human/EPAR/revestive) |
| 4 | Palmitoyl pentapeptide-4 | Can controlled studies of photoaging add a second entry to the skin category alongside GHK-Cu? | [Randomized topical trial](https://pubmed.ncbi.nlm.nih.gov/36909866/) |
| 5 | Linaclotide | How do intestinal secretion and pain endpoints differ across study populations? | [Drugs@FDA application 202811](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=202811) |
| 6 | Plecanatide | Which trial endpoints and adverse events are comparable with linaclotide? | [Drugs@FDA application 208745](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=208745) |
| 7 | Octreotide | How does growth hormone suppression differ from stimulation in the eight current GH-axis entries? | [Drugs@FDA application 019667](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=019667) |
| 8 | Lanreotide | Which biochemical endpoints and formulation differences would support comparison with octreotide? | [Drugs@FDA application 022074](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=022074) |
| 9 | Dulaglutide | Can the direct comparison with semaglutide anchor a diabetes-specific page distinct from the existing weight studies? | [SUSTAIN 7](https://pubmed.ncbi.nlm.nih.gov/29397376/) |
| 10 | Exenatide | How do formulation and duration affect interpretation of the direct semaglutide comparison? | [SUSTAIN 3](https://pubmed.ncbi.nlm.nih.gov/29246950/) |

## Gaps in existing entries

Ten monographs have no published head-to-head page. Afamelanotide and LL-37 each have two human study rows. Thymosin alpha-1 and thymosin beta-4 each have one. AOD-9604, KPV and MOTS-c have preclinical rows only. GHK-Cu, Epithalon and Dihexa have no verified study amounts. Prioritize checking the first four for genuinely comparable outcomes. Keep molecular identity, formulation and model differences visible when considering the remaining six.
