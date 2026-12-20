import { readFileSync } from "node:fs";
import plugin from "tailwindcss/plugin";
import { require as loadTSX } from "tsx/cjs/api";
import { cardData, peptides } from "../src/lib/peptides";
import { sequencePreview } from "../src/lib/sequence-preview";

// Tailwind's plugin loader handles TypeScript but not JSX.
const { TIERS }: typeof import("../src/lib/evidence") =
  loadTSX("../src/lib/evidence.tsx", import.meta.url);

// Resolve the same tokens as TierBadge without maintaining a second palette.
const css = readFileSync("src/app/globals.css", "utf8");
function token(name: string) {
  const value = css.match(new RegExp(`--${name}:\\s*(#[a-f0-9]+);`, "i"))?.[1];
  if (!value) throw new Error(`Missing preview color --${name}`);
  return value;
}

export default plugin(({ addBase }) => {
  for (const p of peptides) {
    const input = p.sequence?.residues;
    if (!input) continue;
    const { floor } = cardData(p);
    const classes = floor ? TIERS[floor].className : "";
    const name = classes.match(/\btext-([\w-]+)/)?.[1];
    const colors = {
      ink: token(name ?? "plum"),
      fill: token(name ? `${name}-bg` : "surface"),
      ring: token(name ? `${name}-ring` : "line"),
      muted: token("muted"),
    };
    const image = (width: number | "search") => {
      const svg = sequencePreview(input, width, colors);
      return svg && `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    };
    const small = image(230);
    if (!small) continue;
    // Only peptide entries carry a slug. Keep the palette's two-line layout.
    addBase({
      "@media (min-width: 40rem)": {
        [`[data-search-sequence="${p.slug}"]`]: {
          display: "block",
          content: image("search")!,
        },
      },
    });
    // Only PeptideCard has this link and status footer combination.
    const selector = `a.group[href="/peptides/${p.slug}"] > .mt-auto::before`;
    addBase({ [selector]: { content: '""', backgroundImage: small } });
    let previous = small;
    for (const width of [280, 420]) {
      const preview = image(width);
      if (preview && preview !== previous) {
        previous = preview;
        addBase({ [`@container (min-width: ${width}px)`]: { [selector]: { backgroundImage: preview } } });
      }
    }
  }
});
