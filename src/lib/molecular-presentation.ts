import type { Peptide } from "./peptides";
import { molecularRecord, type MolecularRecord, type ExperimentalModel } from "./molecular-records";
import { parseSequence } from "./sequence";
import { sequenceStrip } from "./sequence-strip";
import { structureSchematic } from "./structure-schematic";

export type ModelPresentation = Omit<ExperimentalModel, "coordinateSha256" | "imageSha256">;
type IdentityPresentation = Pick<MolecularRecord, "form" | "residueCount" | "formula" | "molarMass" | "pubchem" | "caveat"> & {
  models: ModelPresentation[];
};

export type MolecularPresentation = {
  record: IdentityPresentation | null;
  prose: boolean;
  strip: string | null;
  schematic: boolean;
  count: number | null;
};

/** Server-only. Project the records to small serializable props; preserve
 * the existing server-rendered native radio explorer. Provenance hashes and
 * review locks stay on the server; the visible sources remain in the view. */
export function molecularPresentation(p: Pick<Peptide, "slug" | "sequence">): MolecularPresentation | null {
  if (!p.sequence) return null;
  const seq = p.sequence;
  const record = molecularRecord(p.slug, seq);
  const parsed = parseSequence(seq.residues);
  const schematic = structureSchematic(p.slug, seq);
  const prose = parsed.kind === "prose";
  return {
    record: record ? {
      form: record.form, residueCount: record.residueCount,
      formula: record.formula, molarMass: record.molarMass, pubchem: record.pubchem,
      ...(record.caveat ? { caveat: record.caveat } : {}),
      models: (record.models ?? []).map(m => ({
        accession: m.accession, source: m.source, paper: m.paper, receptor: m.receptor,
        method: m.method, resolution: m.resolution, chain: m.chain, start: m.start,
        modeled: m.modeled, numbering: m.numbering, limitations: m.limitations, image: m.image,
      })),
    } : null,
    prose,
    strip: schematic ?? sequenceStrip(seq.residues),
    schematic: !!schematic,
    count: record?.residueCount ?? (prose ? null : parsed.residues.length),
  };
}
