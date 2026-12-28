import { renderToStaticMarkup } from "react-dom/server";
import type { Peptide, Source } from "../lib/peptides";
import { molecularRecord, type ExperimentalModel } from "../lib/molecular-records";
import { parseSequence } from "../lib/sequence";
import { sequenceStrip } from "../lib/sequence-strip";
import { structureSchematic } from "../lib/structure-schematic";

function SourceLink({ source }: { source: Source }) {
  return <a href={source.href} className="font-medium text-plum-500 underline underline-offset-4">{source.label}</a>;
}

function ModelPlate({ model, name, total }: { model: ExperimentalModel; name: string; total: number }) {
  const end = model.start + model.modeled - 1;
  return (
    <div className="min-w-0 border-t border-line pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-medium text-plum">{model.receptor}</h4>
        <span className="font-mono text-xs text-muted">{model.method} · {model.resolution.toFixed(2)} Å</span>
      </div>
      {/* Fixed, small local scientific plate; preserve the original aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={model.image} width={384} height={576} loading="lazy" decoding="async"
        className="mx-auto my-3 h-60 w-full object-contain"
        alt={`${name} (orange ribbon) bound to ${model.receptor} (teal ribbon), from PDB ${model.accession}.`} />
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <SourceLink source={model.source} />
        <span className="font-mono text-xs text-muted">Chain {model.chain}</span>
      </div>
      <div className="mt-3 text-xs">
        <div className="flex justify-between gap-2 text-muted">
          <span>Modeled residues</span>
          <span className="font-mono font-medium text-ink">{model.modeled} / {total}</span>
        </div>
        <div aria-hidden="true" className="mt-1 flex h-2 overflow-hidden border border-line bg-background">
          <span className="bg-plum-500" style={{ width: `${model.modeled / total * 100}%` }} />
        </div>
        <p className="mt-1 text-muted">{model.start}–{end} · {model.numbering}</p>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink/80">{model.limitations}</p>
      <p className="mt-2 text-xs text-muted"><SourceLink source={model.paper} /></p>
    </div>
  );
}

/** Static, accessible scientific content. Only getServerSideProps calls this. */
export function molecularIdentity(p: Pick<Peptide, "slug" | "name" | "sequence">) {
  if (!p.sequence) return null;
  const sequence = p.sequence;
  const record = molecularRecord(p.slug, sequence);
  const parsed = parseSequence(sequence.residues);
  const schematic = structureSchematic(p.slug, sequence);
  const strip = schematic ?? sequenceStrip(sequence.residues);
  const count = record?.residueCount ?? (parsed.kind === "prose" ? null : parsed.residues.length);
  return renderToStaticMarkup(
    <div className="space-y-4">
      {record && (
        <div className="border-y border-line bg-surface px-4 py-4 sm:px-5">
          <p className="font-serif text-lg font-medium text-plum">{record.form}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted">Residues</dt>
              <dd className="mt-1 font-mono text-lg font-medium text-plum">{count}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Molar mass (computed)</dt>
              <dd className="mt-1 font-mono text-lg font-medium text-plum">{record.molarMass} <span className="text-xs">g/mol</span></dd>
            </div>
            <div className="col-span-2 min-w-0 sm:col-span-1">
              <dt className="text-xs text-muted">Molecular formula</dt>
              <dd className="mt-1 font-mono text-sm font-medium wrap-anywhere text-plum">{record.formula}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Chemical identity and average molar mass: <SourceLink source={record.pubchem} />. Not a measured sample mass.
          </p>
          {record.caveat && <p className="mt-2 text-sm leading-relaxed text-ink/80">{record.caveat}</p>}
        </div>
      )}
      <div className="text-sm leading-relaxed">
        <p className="font-medium text-plum">{parsed.kind === "prose" ? "Structural description" : "Sequence"}{!record && count !== null && ` · ${count} residues`}</p>
        <p className="mt-1"><code className="font-mono wrap-anywhere text-ink">{sequence.residues}</code></p>
        {sequence.note && <p className="mt-2 max-w-prose text-muted">{sequence.note}</p>}
        <p className="mt-2 text-xs text-muted">{sequence.source
          ? <>Sequence source: <SourceLink source={sequence.source} />.</>
          : "No fixed primary sequence citation is recorded in this monograph."}</p>
      </div>
      {strip && (
        <figure id="molecular-figure-1" className="scroll-mt-24 border-t border-line pt-3">
          <figcaption className="mb-2 text-xs font-medium text-muted">
            Figure 1. {schematic ? "Selected structural features (schematic, not a 3D model)." : "Sequence explorer (linear notation, not a 3D model)."}
          </figcaption>
          <div dangerouslySetInnerHTML={{ __html: strip }} />
        </figure>
      )}
      {record?.models?.length ? (
        <figure id="molecular-figure-2" className="scroll-mt-24 rounded-xl border border-line bg-surface p-4 sm:p-5">
          <figcaption>
            <p className="mb-1 text-xs font-medium text-muted">Figure 2. Experimental receptor-bound structures</p>
            <p className="text-sm leading-relaxed text-ink/80">Orange: peptide. Teal: receptor. These models are bound conformations, not complete free-peptide structures.</p>
          </figcaption>
          <div className={`mt-3 grid gap-4 ${record.models.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {record.models.map(model => <ModelPlate key={model.accession} model={model} name={p.name} total={record.residueCount} />)}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
            Coordinate-derived PyMOL renders from the PeptideHormone.com research archive. Structural observations do not establish clinical efficacy.
          </p>
        </figure>
      ) : record && <p className="text-xs leading-relaxed text-muted">No experimental 3D model is presented in this molecular record.</p>}
    </div>,
  );
}
