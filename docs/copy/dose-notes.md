# Dose record notes: worksheet

One short note per record in `data/records.json` → `dose_rows`, shown under the study name on `/{slug}/dosage`. The notes are live as the `shows` and `not_shown` fields on each dose row; edit them in `data/records.json`. A test requires both fields on every row, 30 words or fewer together.

## The rule for a note

- **Two parts, one line each, 25 words or fewer in total.**
  - **Shows:** what the record establishes, in the terms of the study itself.
  - **Doesn't show:** the nearest wrong conclusion a reader might draw.
- **Use only what the record already says**: study, population, route, duration, design and tier. No new facts, and no outcome figures (those live on the monograph with their tier).
- **Never phrase anything as an instruction**: no "start at", "should" or "safe".
- **One note per study is fine.** Rows from the same trial arm set share a note (marked "same as above").

## Field

`shows` and `not_shown` (both `nullable(text)`) on each dose row in `data/schema.ts`, rendered as two small muted lines under the population in the "Study and population" cell. Rows without a note show nothing.

## Notes

### Semaglutide

| Record | Shows | Doesn't show |
|---|---|---|
| semaglutide-1 · Wegovy Study 2 | The labeled weekly injection target in adults with obesity or overweight, without type 2 diabetes, over 68 weeks. | A starting dose; the target was reached through escalation. |
| semaglutide-2 · Wegovy Study 3 | The same weekly target studied in adults with type 2 diabetes and BMI ≥27. | That results transfer from the non-diabetic trials. |
| semaglutide-3 · Wegovy Study 4 | The weekly target given alongside an intensive lifestyle program. | The effect of the drug apart from that program. |
| semaglutide-4 · Wegovy Study 7 | The oral daily amount studied over 64 weeks. | An equivalent to the injection; tablet and injection milligrams are not comparable. |

### Tirzepatide

| Record | Shows | Doesn't show |
|---|---|---|
| tirzepatide-5, -6, -7 · SURMOUNT-1 | Three weekly targets compared in one 72-week trial of adults without type 2 diabetes. | That the highest arm suits everyone; arms were assigned, not adjusted to response. |
| tirzepatide-8, -9 · SURMOUNT-2 | Two weekly targets studied in adults with type 2 diabetes and BMI ≥27. | That the SURMOUNT-1 results apply to this group. |

### Retatrutide

| Record | Shows | Doesn't show |
|---|---|---|
| retatrutide-10, -11, -12 · Phase 3 | Three weekly targets studied for 80 weeks in adults with obesity, without diabetes. | An approved dose; retatrutide has no approval. |
| retatrutide-13 to -16 · Phase 2 | The earlier dose-finding range over 48 weeks. | The doses carried into phase 3; those are listed separately. |

### Tesamorelin

| Record | Shows | Doesn't show |
|---|---|---|
| tesamorelin-18 · Pivotal studies | The daily amount used with the original 1 mg vial in the trials behind approval. | The amount for the current formulations, which differ. |
| tesamorelin-19 · Egrifta SV | The labeled daily amount for this formulation. | Interchangeability with the WR formulation or the original vial. |
| tesamorelin-20 · Egrifta WR | The labeled daily amount for this formulation. | Interchangeability with the SV formulation or the original vial. |

### Liraglutide

| Record | Shows | Doesn't show |
|---|---|---|
| liraglutide-23 · Saxenda Study 1 | The labeled daily target in adults without type 2 diabetes over 56 weeks. | A starting dose; the target was reached through escalation. |
| liraglutide-24 · Saxenda Study 2 | The same target studied in adults with type 2 diabetes. | Comparability with the diabetes-treatment product, which is labeled separately. |
| liraglutide-25 · Saxenda Study 3 | The target studied after a dietary run-in. | The effect without that run-in. |

### Cagrilintide

| Record | Shows | Doesn't show |
|---|---|---|
| cagrilintide-29 to -33 · Phase 2 | Five weekly targets compared over 26 weeks in adults without diabetes. | A phase 3 dose; these are dose-finding arms. |

### Bremelanotide

| Record | Shows | Doesn't show |
|---|---|---|
| bremelanotide-22 · Two phase 3 trials | The labeled single as-needed amount in premenopausal women with acquired, generalized HSDD. | Use in any other population; the label is limited to this group. |

### Afamelanotide

| Record | Shows | Doesn't show |
|---|---|---|
| afamelanotide-26 · CUV039 | The implant amount used in adults with erythropoietic protoporphyria, over 180 days. | Use for tanning or any other condition. |
| afamelanotide-27 · CUV029 | The same implant over a longer, 270-day schedule. | Use for tanning or any other condition. |

### Ipamorelin

| Record | Shows | Doesn't show |
|---|---|---|
| ipamorelin-21 · Postoperative ileus | A weight-based intravenous amount given in hospital after bowel surgery. | Any subcutaneous or outpatient use. |

### Thymosin alpha-1

| Record | Shows | Doesn't show |
|---|---|---|
| thymosin-alpha-1-41 · ETASS | An amount given alongside standard care to adults in intensive care with severe sepsis. | Use outside intensive care or for other conditions. |

### LL-37

| Record | Shows | Doesn't show |
|---|---|---|
| ll-37-34, -35 · HEAL LL-37 | Two topical concentrations applied to venous leg ulcers under compression therapy. | Any injected or whole-body amount. |

### Thymosin beta-4

| Record | Shows | Doesn't show |
|---|---|---|
| thymosin-beta-4-36 · RGN-259 | An eye-drop concentration studied for 28 days in moderate to severe dry eye. | Any injected amount; this is an eye-drop formulation. |

### Animal and cell records

| Record | Shows | Doesn't show |
|---|---|---|
| aod-9604-17 · Zucker rats | A weight-based oral amount given to obese rats for 19 days. | A human dose; rat amounts do not scale directly by weight. |
| semax-28 · Rats | A weight-based intranasal amount used to study brain gene expression. | A human dose, or any clinical effect. |
| kpv-37 · Cell culture | A concentration applied to intestinal cells in a dish. | Any amount a person or animal would take. |
| kpv-38 · Mice | A concentration in drinking water for mice with induced colitis. | How much each mouse received; that depends on water intake. |
| mots-c-39 · Cell culture | A concentration applied to human kidney cells for up to 72 hours. | Any amount a person or animal would take. |
| mots-c-40 · Mice | A weight-based injected amount given to male mice for 7 days. | A human dose; mouse amounts do not scale directly by weight. |

### SS-31

| Record | Shows | Doesn't show |
|---|---|---|
| ss-31-42 · Forzinity · Barth syndrome crossover trial | The daily amount in the Barth syndrome trial described in the FDA label. | That it beat placebo on either primary endpoint. |
| ss-31-43 · MMPOWER-3 | The daily amount compared with placebo in a phase 3 trial. | That it improved walking distance or fatigue. |
| ss-31-44 · ReCLAIM-2 | The daily amount compared with placebo in dry macular degeneration. | A benefit on either primary endpoint. |
| ss-31-45 · PROGRESS-HF · 4 mg arm | One of two daily amounts tested against placebo for four weeks. | That either amount improved heart function. |
| ss-31-46 · PROGRESS-HF · 40 mg arm | One of two daily amounts tested against placebo for four weeks. | That either amount improved heart function. |
| ss-31-47 · Aged muscle study | A steady daily amount delivered by pump to mice. | A human dose; mouse amounts do not scale directly by weight. |

### Kisspeptin

| Record | Shows | Doesn't show |
|---|---|---|
| kisspeptin-48 · Second-dose IVF trial | The amount of kisspeptin-54 in each injection, given under hospital supervision. | An amount for kisspeptin-10, or for use outside an IVF cycle. |
| kisspeptin-49 · IVF trigger trial · 3.2 nmol/kg arm | One of four single amounts of kisspeptin-54, assigned at random. | A comparison with placebo; the trial was open label. |
| kisspeptin-50 · IVF trigger trial · 6.4 nmol/kg arm | One of four single amounts of kisspeptin-54, assigned at random. | A comparison with placebo; the trial was open label. |
| kisspeptin-51 · IVF trigger trial · 9.6 nmol/kg arm | One of four single amounts of kisspeptin-54, assigned at random. | A comparison with placebo; the trial was open label. |
| kisspeptin-52 · IVF trigger trial · 12.8 nmol/kg arm | One of four single amounts of kisspeptin-54, assigned at random. | A comparison with placebo; the trial was open label. |
| kisspeptin-53 · Hypothalamic amenorrhea trial | The amount of kisspeptin-54 in each injection. | A lasting response; the hormone response shrank with repeated use. |

### Melanotan II

| Record | Shows | Doesn't show |
|---|---|---|
| melanotan-ii-54 · Erectile dysfunction crossover trial | The amount injected before a 6-hour monitoring period. | That it is well tolerated; some injections caused severe nausea. |

### Sermorelin

| Record | Shows | Doesn't show |
|---|---|---|
| sermorelin-55 · Comparison with growth hormone · lower arm | One of two amounts of GHRH(1-29)-NH2, the sermorelin sequence, compared with growth hormone. | That it works as well as growth hormone. |
| sermorelin-56 · Comparison with growth hormone · higher arm | One of two amounts of GHRH(1-29)-NH2, the sermorelin sequence, compared with growth hormone. | That it works as well as growth hormone. |

### GHRP-2

| Record | Shows | Doesn't show |
|---|---|---|
| ghrp-2-57 · Critical illness infusion study | The starting bolus. The infusion then ran at the same amount per hour. | Safety or recovery; the study measured hormones over one night. |

### GHRP-6

| Record | Shows | Doesn't show |
|---|---|---|
| ghrp-6-58 · Aging and hormone response study | A fixed test amount, with the order of tests assigned at random. | Any effect beyond a short rise in growth hormone. |
| ghrp-6-59 · Hypothyroidism study | A weight-based test amount, compared with GHRH on separate days. | A treatment for hypothyroidism or for low growth hormone. |

### Hexarelin

| Record | Shows | Doesn't show |
|---|---|---|
| hexarelin-60 · Naloxone interaction trial | The amount given with or without an opioid blocker in a double-blind trial. | An effect on health; cortisol and prolactin rose along with growth hormone. |
| hexarelin-61 · Repeated bolus study | The amount in each bolus, with tests run in random order. | What repeated daily use would do. |

### BPC-157

| Record | Shows | Doesn't show |
|---|---|---|
| bpc-157-62 · Achilles tendon repair | The amount given to rats after the tendon was cut and repaired. | Significantly stronger tendons than in untreated rats. |

### TB-500

| Record | Shows | Doesn't show |
|---|---|---|
| tb-500-63 · Achilles tendon repair | The amount of material labeled TB-500 given to rats after tendon repair. | Which molecule was given; the paper calls TB-500 synthetic thymosin beta-4. |

### GHK-Cu

| Record | Shows | Doesn't show |
|---|---|---|
| ghk-cu-64 · Knee ligament reconstruction · lower arm | One of two concentrations injected into the knee after surgery. | The mass each rat received, or a lasting gain. |
| ghk-cu-65 · Knee ligament reconstruction · higher arm | One of two concentrations injected into the knee after surgery. | The mass each rat received, or a lasting gain. |

### CJC-1295

| Record | Shows | Doesn't show |
|---|---|---|
| cjc-1295-66 · Growth study | A fixed amount per mouse, tested at three intervals. | A human dose, or an effect in animals that make their own GHRH. |

### Epithalon

| Record | Shows | Doesn't show |
|---|---|---|
| epithalon-67 · Mammary tumor study | A fixed daily amount per mouse, given in monthly courses. | Protection from cancer in people. |
| epithalon-68 · Lifespan study | The same monthly course, continued for life. | A longer average life; mean lifespan did not change. |

### Selank

| Record | Shows | Doesn't show |
|---|---|---|
| selank-69 · Chronic mild stress study | The amount given into the nose of rats, with and without stress. | A human dose, or the safety of combining it with diazepam. |

### DSIP

| Record | Shows | Doesn't show |
|---|---|---|
| dsip-70 · Sleep recordings · intravenous | An amount that increased light sleep in rabbits. | A benefit in people with insomnia. |
| dsip-71 · Sleep recordings · subcutaneous | The larger amount used when the peptide was given under the skin. | That the two routes are interchangeable. |

### Humanin

| Record | Shows | Doesn't show |
|---|---|---|
| humanin-72 · Nerve pain models | The amount given to mice with three kinds of nerve injury. | Pain relief in people. |
| humanin-73 · Breast cancer model | A fixed amount per mouse in a study where tumors grew faster. | A benefit; this study raises a safety question. |

## Data problems found while drafting (please confirm)

1. **Fixed: kpv-38 and mots-c-40 were filed as in-vitro records**, but both studied live mice. On the dosage page they appear under "In vitro" and not "Animal". Both now set `model: "animal"`.
2. **Fixed: the cagrilintide population said "dyslipidaemia"**, which is UK spelling. The site uses US spelling: "dyslipidemia".
3. **Seven records have no duration** (tesamorelin-19 and -20, semax-28, ll-37-34 and -35, kpv-37 and -38). The page shows "Not verified" for these, which is correct; the tesamorelin notes rely on the label, not a trial length.
4. **"The same weekly target" (semaglutide-2) and "Use for tanning" (afamelanotide)** are inferences from the population fields: the first that the dose matches Study 2, the second confirmed by the editor (2026-12-21): afamelanotide is used for tanning, and the record does not support that use. Strike them if you'd rather keep the notes strictly to what the record says.
