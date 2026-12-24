import { agonist } from "./agonist";
import { antagonist } from "./antagonist";
import { partialAgonist } from "./partial-agonist";
import { allostericModulator } from "./allosteric-modulator";
import { receptor } from "./receptor";
import { ligand } from "./ligand";
import { affinity } from "./affinity";
import { potency } from "./potency";
import { efficacy } from "./efficacy";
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
];
