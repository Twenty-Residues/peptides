/**
 * Brand colours for places CSS variables cannot reach: inline SVG, Open
 * Graph images (Satori), the web manifest and theme-color. Keep in step with
 * the tokens in src/app/globals.css.
 */
export const BRAND = {
  plum: "#2f1e4e",
  plumDeep: "#241539", // == --foreground
  canvas: "#f6f8fa", // == --background
  white: "#ffffff",
  gold: "#ffc107",
  // Logo and dark-card accents
  lilac: "#c1afd9",
  pearl: "#faf6ff",
  mist: "#efe9f5",
  haze: "#d9cfe6",
} as const;

/** Signal colours on a dark (plum) canvas, matching --good/--info/--caution/--quiet. */
export const SIGNAL_ON_DARK = {
  good: "#34d399",
  info: "#38bdf8",
  caution: "#fbbf24",
  quiet: "#a3a3a3",
} as const;
