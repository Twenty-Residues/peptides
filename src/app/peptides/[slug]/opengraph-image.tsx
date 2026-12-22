import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";
import { monographPreview } from "@/lib/monograph-preview";
import { ogCard, ogFonts, OgMark, OG_SIZE, TIER_COLOR } from "@/lib/og";
import { getPeptide, peptides } from "@/lib/peptides";

export const alt = "Peptides.info monograph";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return peptides.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getPeptide(slug);
  if (!p) return ogCard({ eyebrow: "Catalog", headline: "Peptides.info", pills: [] });
  const { name, cue, statement, floor, status } = monographPreview(p);
  // Keep hyphenated compound names together in the PNG. Preserve plain text in alt.
  const passage = statement.replaceAll(name, name.replaceAll("-", "\u2011"));
  const row = { display: "flex", alignItems: "center", justifyContent: "space-between" } as const;

  return new ImageResponse(
    <div style={{
      ...row, flexDirection: "column", alignItems: "stretch", width: "100%", height: "100%",
      background: `linear-gradient(115deg, ${BRAND.plum}, ${BRAND.plumDeep})`,
      padding: "48px 62px", fontFamily: "Inter", color: BRAND.white,
    }}>
      <div style={{ ...row, fontSize: 34 }}>
        <div style={{ ...row, gap: 16, fontFamily: "Lora", fontSize: 40 }}>
          <OgMark />
          Peptides.info
        </div>
        {cue && <div style={{ color: BRAND.gold }}>{cue}</div>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 19 }}>
        <div style={{ fontFamily: "Lora", fontSize: 90, lineHeight: 1.16 }}>{name}</div>
        <div style={{ fontSize: 45, lineHeight: 1.19, color: BRAND.pearl }}>{passage}</div>
      </div>
      <div style={{ ...row, borderTop: `2px solid ${BRAND.lilac}`, paddingTop: 24, fontSize: 35 }}>
        {floor && (
          <div style={{ ...row, gap: 13 }}>
            <div style={{ width: 21, height: 21, borderRadius: 21, background: TIER_COLOR[floor] }} />
            Strongest claim · Tier {floor}
          </div>
        )}
        {status && <div style={{ color: BRAND.mist }}>{status}</div>}
      </div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
