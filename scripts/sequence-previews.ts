import { readFileSync } from "node:fs";
import plugin from "tailwindcss/plugin";
import { peptides } from "../src/lib/peptides";
import { sequencePreview } from "../src/lib/sequence-preview";

// Sequence marks identify residues, not clinical evidence tiers.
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
    const colors = {
      ink: token("plum"),
      fill: token("surface"),
      ring: token("plum-500"),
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
