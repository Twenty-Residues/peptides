import { agonist } from "./agonist";
import { antagonist } from "./antagonist";
import { partialAgonist } from "./partial-agonist";
import type { GlossaryRecord } from "../../../data/kinds";

export const glossary: GlossaryRecord[] = [
  agonist,
  antagonist,
  partialAgonist,
];
