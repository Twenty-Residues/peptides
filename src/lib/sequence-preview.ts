import { parseSequence } from "./sequence";

type Palette = { ink: string; fill: string; ring: string; muted: string };

// SVG backgrounds cannot inherit CSS variables. The build supplies the
// resolved structural palette. Only parser-approved residue codes enter the SVG.
export function sequencePreview(input: string, size: number | "search", colors: Palette) {
  const parsed = parseSequence(input);
  if (parsed.kind === "prose") return null;
  const { residues } = parsed;
  const search = size === "search";
  const width = search ? 184 : size;
  const limit = search
    ? (parsed.kind === "one-letter" ? 6 : 2)
    : (width < 420 ? 8 : 15);
  const gap = 3;
  const countWidth = search ? 36 : 70;
  const ellipsisWidth = 13;
  const tiles: string[] = [];
  const lines: string[] = [];
  let x = 0;
  let runStart = 0;
  let runX = 0;
  for (const [i, code] of residues.entries()) {
    const w = code.length === 1 ? 18 : code.length * 8 + 8;
    // Reserve the full count and, if necessary, a truncation mark.
    const suffix = gap + 6 + countWidth + (i + 1 < residues.length ? ellipsisWidth : 0);
    if (i >= limit || x + w + suffix > width) break;
    if (code !== residues[i - 1]) {
      runStart = i;
      runX = x;
    }
    tiles.push(
      `<rect x="${x + 0.5}" y=".5" width="${w - 1}" height="23" rx="4"/>` +
      `<text x="${x + w / 2}" y="16">${code}</text>`,
    );
    x += w + gap;
    if (i - runStart >= 2) {
      lines[runStart] = `<path d="M${runX} 27H${x - gap}"/>`;
    }
  }
  const truncated = tiles.length < residues.length;
  const countX = x + 6 + (truncated ? ellipsisWidth : 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${countX + countWidth}" height="29" viewBox="0 0 ${countX + countWidth} 29">
<style>rect{fill:${colors.fill};stroke:${colors.ring};stroke-opacity:.2}text{font:600 13px monospace;text-anchor:middle;fill:${colors.ink}}path{stroke:${colors.ink};stroke-width:2}</style>
${tiles.join("")}${lines.join("")}${truncated ? `<text x="${x + 6}" y="16">…</text>` : ""}
<text x="${countX}" y="16" style="font:12px sans-serif;text-anchor:start;fill:${colors.muted}">${residues.length} ${search ? "aa" : "residues"}</text></svg>`;
}
