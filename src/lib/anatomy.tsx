import { Fragment, type ReactNode } from "react";
import type { Diagram } from "./structures";

export type Feature = { tile: ReactNode; title: string; detail: string };

// Phrasing content only. Native radios keep one tab stop and support arrow keys.
export function Anatomy({ features, prompt }: { features: Feature[]; prompt: string }) {
  return (
    <span className="my-3 block max-w-3xl">
      <span className="mb-2 block text-sm font-medium text-plum">{prompt}</span>
      <span role="radiogroup" aria-label={prompt} className="anatomy flex flex-wrap items-start gap-1.5">
        {features.map(({ tile, title, detail }, i) => (
          <Fragment key={title}>
            <label>
              <input className="sr-only" type="radio" name="peptide-anatomy" defaultChecked={i === 0}
                aria-label={title} aria-describedby={`anatomy-${i}`} />
              {typeof tile === "string" ? <span className="grid min-h-9 place-items-center rounded-md bg-plum-050 px-2.5 font-mono text-sm text-plum">{tile}</span> : tile}
            </label>
            <span id={`anatomy-${i}`} className="order-last mt-2 w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink">
              <strong className="block font-medium text-plum">{title}</strong>
              <span>{detail}</span>
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}

const aminoAcids: Record<string, [string, string, string]> = {
  A: ["Ala", "Alanine", "A small methyl group forms its side chain."],
  R: ["Arg", "Arginine", "Its side chain usually carries a positive charge at physiological pH."],
  N: ["Asn", "Asparagine", "Its side chain ends in a polar amide group."],
  D: ["Asp", "Aspartic acid", "Its side chain usually carries a negative charge at physiological pH."],
  C: ["Cys", "Cysteine", "Two cysteine side chains can form a disulfide bridge."],
  E: ["Glu", "Glutamic acid", "Its acidic side chain is one carbon longer than that of aspartic acid."],
  Q: ["Gln", "Glutamine", "Its side chain contains an amide and is one carbon longer than that of asparagine."],
  G: ["Gly", "Glycine", "A single hydrogen forms its side chain, leaving the backbone relatively free to bend."],
  H: ["His", "Histidine", "The ring in its side chain can accept or release a proton."],
  I: ["Ile", "Isoleucine", "Its nonpolar side chain branches close to the backbone."],
  L: ["Leu", "Leucine", "Its nonpolar side chain branches farther from the backbone than isoleucine’s."],
  K: ["Lys", "Lysine", "Its side chain ends in an amino group that can serve as an attachment site."],
  M: ["Met", "Methionine", "Its side chain contains sulfur between two carbon atoms."],
  F: ["Phe", "Phenylalanine", "Its side chain contains a six-carbon aromatic ring."],
  P: ["Pro", "Proline", "Its side chain loops back to the backbone nitrogen and limits rotation."],
  S: ["Ser", "Serine", "Its short side chain carries a hydroxyl group."],
  T: ["Thr", "Threonine", "Its branched side chain carries a hydroxyl group."],
  W: ["Trp", "Tryptophan", "Two fused rings form most of its side chain."],
  Y: ["Tyr", "Tyrosine", "Its aromatic ring carries a hydroxyl group."],
  V: ["Val", "Valine", "Its side chain splits into two methyl groups."],
};

const names = new Map<string, [string, string]>();
for (const [letter, [code, name, detail]] of Object.entries(aminoAcids)) {
  names.set(letter, [name, detail]);
  names.set(code, [name, detail]);
}
names.set("Aib", ["α-Aminoisobutyric acid", "Two methyl groups attach to its central carbon."]);
names.set("Nle", ["Norleucine", "Its carbon side chain is straight, unlike the branched chain of leucine."]);
names.set("2-Nal", ["2-Naphthylalanine", "Its side chain contains a pair of fused carbon rings."]);
names.set("2-Me-Trp", ["2-Methyltryptophan", "A methyl group attaches at position 2 of the indole ring."]);

export function residueInfo(code: string) {
  const d = code.startsWith("D-");
  const [name, detail] = names.get(code.replace(/^D-/, ""))!;
  return { name: d ? "D-" + name : name, detail: d ? "D marks the mirror image of the L form. " + detail : detail };
}

// Describe only the sites shown by the pinned structural source.
export function sites(d: Diagram): Feature[] {
  switch (d.kind) {
    case "backbone":
      return [
        ...d.sites.map((site, i) => {
          const change = d.changes[i];
          const name = change === "Modified" ? (i === 0 ? "Aib" : "Arg") : change;
          const info = name === "αMeL" ? { name: "α-Methylleucine", detail: "Leucine carries an extra methyl group at its alpha carbon." } : residueInfo(name);
          return { tile: change === "Modified" ? "Pos. " + site : name + site,
            title: info.name + " · " + site, detail: info.detail };
        }),
        { tile: "Lys" + d.attachment, title: "Lysine · " + d.attachment,
          detail: `A ${d.connector.toLowerCase()} connects this side chain to a ${d.lipid}. The branch sits outside the numbered backbone.` },
      ];
    case "ring":
      return [
        { tile: "Nle", title: "Norleucine", detail: "This acetylated residue sits outside the six-residue ring." },
        { tile: "Asp–Lys", title: "Ring closure", detail: "A bond between the side chains of aspartic acid and lysine closes the loop." },
        { tile: "D-Phe", title: "D-Phenylalanine", detail: residueInfo("D-Phe").detail },
        { tile: d.end, title: "C-terminus", detail: d.end === "Amide" ? "The chain ends in an amide group (–CONH₂)." : "The chain ends in a free carboxyl group (–COOH)." },
      ];
    case "termini":
      return [
        { tile: "Tyr1", title: "Tyrosine · 1", detail: "A hexenoyl group caps the start of the chain. The cap does not add a residue." },
        { tile: "Leu44", title: "Leucine · 44", detail: "The final leucine ends in an amide group (–CONH₂)." },
      ];
    case "bridged":
      return [
        { tile: "Cys2–Cys7", title: "Disulfide bridge", detail: "The sulfur atoms of these two cysteines form a bond across the chain." },
        { tile: "γGlu", title: "Glutamyl linker", detail: "This group joins the start of the chain to the C20 fatty diacid." },
        { tile: "Amide", title: "C-terminus", detail: "The chain ends in an amide group (–CONH₂)." },
      ];
    case "extended":
      return [
        { tile: d.core, title: "Modified core", detail: "Four residues differ from the original sequence. The cited abstract does not specify their positions." },
        { tile: d.extension, title: "Lysine derivative", detail: "This addition at the end of the chain carries the albumin-binding group." },
      ];
  }
}
