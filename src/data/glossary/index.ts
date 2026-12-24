import { agonist } from "./agonist";
import { antagonist } from "./antagonist";
import { partialAgonist } from "./partial-agonist";
import { allostericModulator } from "./allosteric-modulator";
import { receptor } from "./receptor";
import { ligand } from "./ligand";
import { affinity } from "./affinity";
import { potency } from "./potency";
import { efficacy } from "./efficacy";
import { selectivity } from "./selectivity";
import { desensitization } from "./desensitization";
import { halfLife } from "./half-life";
import { bioavailability } from "./bioavailability";
import { pharmacokinetics } from "./pharmacokinetics";
import { pharmacodynamics } from "./pharmacodynamics";
import { clearance } from "./clearance";
import { volumeOfDistribution } from "./volume-of-distribution";
import { steadyState } from "./steady-state";
import { cmax } from "./cmax";
import { auc } from "./auc";
import { firstPassMetabolism } from "./first-pass-metabolism";
import { subcutaneous } from "./subcutaneous";
import { intranasal } from "./intranasal";
import { topical } from "./topical";
import { intravenous } from "./intravenous";
import { peptide } from "./peptide";
import { protein } from "./protein";
import { aminoAcid } from "./amino-acid";
import { residue } from "./residue";
import { peptideBond } from "./peptide-bond";
import { nTerminus } from "./n-terminus";
import { cTerminus } from "./c-terminus";
import { sequence } from "./sequence";
import { molecularWeight } from "./molecular-weight";
import { dAminoAcid } from "./d-amino-acid";
import { cyclization } from "./cyclization";
import { disulfideBond } from "./disulfide-bond";
import { acetylation } from "./acetylation";
import { amidation } from "./amidation";
import { lipidation } from "./lipidation";
import { pegylation } from "./pegylation";
import { acylation } from "./acylation";
import { analog } from "./analog";
import { fragment } from "./fragment";
import { prohormone } from "./prohormone";
import { peptidase } from "./peptidase";
import { dpp4 } from "./dpp-4";
import { albuminBinding } from "./albumin-binding";
import { copperComplex } from "./copper-complex";
import { acetateSalt } from "./acetate-salt";
import { trifluoroacetate } from "./trifluoroacetate";
import { glp1 } from "./glp-1";
import { gip } from "./gip";
import { glucagonReceptor } from "./glucagon-receptor";
import { amylin } from "./amylin";
import { incretin } from "./incretin";
import { ghrh } from "./ghrh";
import { ghrelinReceptor } from "./ghrelin-receptor";
import { growthHormone } from "./growth-hormone";
import { igf1 } from "./igf-1";
import { somatostatin } from "./somatostatin";
import { melanocortin } from "./melanocortin";
import { alphaMsh } from "./alpha-msh";
import { mc1r } from "./mc1r";
import { mc4r } from "./mc4r";
import { bdnf } from "./bdnf";
import { hgfCMet } from "./hgf-c-met";
import { nfKb } from "./nf-kb";
import { angiogenesis } from "./angiogenesis";
import { collagen } from "./collagen";
import { extracellularMatrix } from "./extracellular-matrix";
import { mitochondrialPeptide } from "./mitochondrial-peptide";
import { telomerase } from "./telomerase";
import { cathelicidin } from "./cathelicidin";
import { thymosin } from "./thymosin";
import { randomizedControlledTrial } from "./randomized-controlled-trial";
import { placebo } from "./placebo";
import { doubleBlind } from "./double-blind";
import { openLabel } from "./open-label";
import { crossoverTrial } from "./crossover-trial";
import { phase1 } from "./phase-1";
import { phase2 } from "./phase-2";
import { phase3 } from "./phase-3";
import { pivotalTrial } from "./pivotal-trial";
import { cohortStudy } from "./cohort-study";
import { caseSeries } from "./case-series";
import { systematicReview } from "./systematic-review";
import { metaAnalysis } from "./meta-analysis";
import { primaryEndpoint } from "./primary-endpoint";
import { surrogateEndpoint } from "./surrogate-endpoint";
import { secondaryEndpoint } from "./secondary-endpoint";
import { intentionToTreat } from "./intention-to-treat";
import { confidenceInterval } from "./confidence-interval";
import { pValue } from "./p-value";
import { relativeRisk } from "./relative-risk";
import { absoluteRisk } from "./absolute-risk";
import { hazardRatio } from "./hazard-ratio";
import { publicationBias } from "./publication-bias";
import { preclinical } from "./preclinical";
import { inVitro } from "./in-vitro";
import { inVivo } from "./in-vivo";
import { animalModel } from "./animal-model";
import { retraction } from "./retraction";
import { expressionOfConcern } from "./expression-of-concern";
import { clinicalTrialRegistry } from "./clinical-trial-registry";
import { evidenceTier } from "./evidence-tier";
import { offLabel } from "./off-label";
import { investigationalNewDrug } from "./investigational-new-drug";
import { newDrugApplication } from "./new-drug-application";
import { orphanDrug } from "./orphan-drug";
import { boxedWarning } from "./boxed-warning";
import { contraindication } from "./contraindication";
import { adverseEvent } from "./adverse-event";
import { compoundingPharmacy } from "./compounding-pharmacy";
import { section503a } from "./503a";
import { section503b } from "./503b";
import { bulkDrugSubstance } from "./bulk-drug-substance";
import { importAlert } from "./import-alert";
import { researchUseOnly } from "./research-use-only";
import { certificateOfAnalysis } from "./certificate-of-analysis";
import { secretagogue } from "./secretagogue";
import type { GlossaryRecord } from "../../../data/kinds";

export const glossary: GlossaryRecord[] = [
  agonist,
  antagonist,
  partialAgonist,
  allostericModulator,
  receptor,
  ligand,
  affinity,
  potency,
  efficacy,
  selectivity,
  desensitization,
  halfLife,
  bioavailability,
  pharmacokinetics,
  pharmacodynamics,
  clearance,
  volumeOfDistribution,
  steadyState,
  cmax,
  auc,
  firstPassMetabolism,
  subcutaneous,
  intranasal,
  topical,
  intravenous,
  peptide,
  protein,
  aminoAcid,
  residue,
  peptideBond,
  nTerminus,
  cTerminus,
  sequence,
  molecularWeight,
  dAminoAcid,
  cyclization,
  disulfideBond,
  acetylation,
  amidation,
  lipidation,
  pegylation,
  acylation,
  analog,
  fragment,
  prohormone,
  peptidase,
  dpp4,
  albuminBinding,
  copperComplex,
  acetateSalt,
  trifluoroacetate,
  glp1,
  gip,
  glucagonReceptor,
  amylin,
  incretin,
  ghrh,
  ghrelinReceptor,
  growthHormone,
  igf1,
  somatostatin,
  melanocortin,
  alphaMsh,
  mc1r,
  mc4r,
  bdnf,
  hgfCMet,
  nfKb,
  angiogenesis,
  collagen,
  extracellularMatrix,
  mitochondrialPeptide,
  telomerase,
  cathelicidin,
  thymosin,
  randomizedControlledTrial,
  placebo,
  doubleBlind,
  openLabel,
  crossoverTrial,
  phase1,
  phase2,
  phase3,
  pivotalTrial,
  cohortStudy,
  caseSeries,
  systematicReview,
  metaAnalysis,
  primaryEndpoint,
  surrogateEndpoint,
  secondaryEndpoint,
  intentionToTreat,
  confidenceInterval,
  pValue,
  relativeRisk,
  absoluteRisk,
  hazardRatio,
  publicationBias,
  preclinical,
  inVitro,
  inVivo,
  animalModel,
  retraction,
  expressionOfConcern,
  clinicalTrialRegistry,
  evidenceTier,
  offLabel,
  investigationalNewDrug,
  newDrugApplication,
  orphanDrug,
  boxedWarning,
  contraindication,
  adverseEvent,
  compoundingPharmacy,
  section503a,
  section503b,
  bulkDrugSubstance,
  importAlert,
  researchUseOnly,
  certificateOfAnalysis,
  secretagogue,
];
