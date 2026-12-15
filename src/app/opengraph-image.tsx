import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND, SIGNAL_ON_DARK } from "@/lib/brand";

/** Bundled so the OG image uses the site's own type pairing. */
const font = (file: string) =>
  readFile(join(process.cwd(), "src", "app", "fonts", file));
const lora = font("Lora-Medium.ttf");
const inter = font("Inter-Regular.ttf");

export const alt = "Peptides.info — every peptide, graded by how well it's proven";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [loraData, interData] = await Promise.all([lora, inter]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: `linear-gradient(135deg, ${BRAND.plum} 0%, ${BRAND.plumDeep} 100%)`,
          color: BRAND.white,
          padding: "72px 80px",
          fontFamily: "Lora, Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg viewBox="0 0 64 64" width="72" height="72">
            <rect width="64" height="64" rx="15" fill={BRAND.white} fillOpacity="0.08" />
            <path
              d="M15 41 32 22 49 41"
              fill="none"
              stroke={BRAND.lilac}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="41" r="6.5" fill={BRAND.pearl} />
            <circle cx="32" cy="22" r="8" fill={BRAND.gold} />
            <circle cx="49" cy="41" r="6.5" fill={BRAND.pearl} />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -0.5 }}>
            Peptides.info
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 78,
              lineHeight: 1.08,
              display: "flex",
              flexDirection: "column",
              maxWidth: 1000,
            }}
          >
            <span>Every peptide, graded</span>
            <div style={{ display: "flex", gap: 22 }}>
              <span>by how well it&apos;s</span>
              <span style={{ color: BRAND.gold }}>proven.</span>
            </div>
          </div>
          <div
            style={{
              fontSize: 30,
              marginTop: 32,
              color: BRAND.haze,
              fontFamily: "Inter, Arial, sans-serif",
            }}
          >
            Every claim tiered and cited to a fixed record. We sell nothing.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 22,
          }}
        >
          {[
            [SIGNAL_ON_DARK.good, "T1 Established"],
            [SIGNAL_ON_DARK.info, "T2 Clinical"],
            [SIGNAL_ON_DARK.caution, "T3 Preclinical"],
            [SIGNAL_ON_DARK.quiet, "T4 Emerging"],
          ].map(([c, label]) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 18px",
                borderRadius: 999,
                border: "1.5px solid rgba(255,255,255,0.25)",
                color: BRAND.mist,
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  background: c,
                }}
              />
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Lora", data: loraData, weight: 500, style: "normal" },
        { name: "Inter", data: interData, weight: 400, style: "normal" },
      ],
    },
  );
}
