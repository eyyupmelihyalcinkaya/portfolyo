import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const fontDir = join(process.cwd(), "node_modules/@fontsource/atkinson-hyperlegible-next/files");
const font = (subset: string, weight: 400 | 600) =>
  readFile(join(fontDir, `atkinson-hyperlegible-next-${subset}-${weight}-normal.woff`));

/** Chalk-on-slate share card that matches the site: the M/Y mark, a title and a line under it. */
export async function ogImage({ eyebrow, title, lines }: { eyebrow: string; title: string; lines: string[] }) {
  const [l4, e4, l6, e6] = await Promise.all([font("latin", 400), font("latin-ext", 400), font("latin", 600), font("latin-ext", 600)]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#1a1b1d",
          color: "#edeef0",
          padding: "72px 80px",
          fontFamily: "Atkinson",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "rgba(237,238,240,0.6)" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#ff8a3d" }} />
            {eyebrow}
          </div>
          <div style={{ display: "flex", fontSize: title.length > 26 ? 76 : 96, fontWeight: 600, lineHeight: 1.02, marginTop: 36, letterSpacing: -1 }}>
            {title}
          </div>
          <div style={{ display: "flex", width: 520, height: 6, background: "#edeef0", marginTop: 30, borderRadius: 3, opacity: 0.85 }} />
          <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontSize: 30, color: "rgba(237,238,240,0.72)", gap: 6 }}>
            {lines.map((l) => (
              <div key={l} style={{ display: "flex" }}>
                {l}
              </div>
            ))}
          </div>
        </div>
        <svg width="270" height="252" viewBox="220 270 450 420" style={{ marginTop: 10 }}>
          <g fill="#edeef0">
            <polygon points="283,290 308,282 307,523 286,527" />
            <polygon points="574,290 596,282 598,520 576,524" />
            <polygon points="231,531 652,521 653,531 232,542" />
            <polygon points="287,297 306,282 447,458 428,474" />
            <polygon points="433,463 582,286 594,295 445,474" />
          </g>
          <path d="M437 468 L437 640" stroke="#edeef0" strokeWidth="6" />
          <circle cx="437" cy="652" r="20" fill="#ff8a3d" />
        </svg>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Atkinson", data: l4, weight: 400, style: "normal" },
        { name: "Atkinson", data: e4, weight: 400, style: "normal" },
        { name: "Atkinson", data: l6, weight: 600, style: "normal" },
        { name: "Atkinson", data: e6, weight: 600, style: "normal" },
      ],
    },
  );
}
