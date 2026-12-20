import { ImageResponse } from "next/og";
import { OG, OgMark, loadOgFonts } from "@/components/brand/og";

export const alt = "Caret — reviews that point at the exact line";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PROVIDERS = ["Gemini", "Ollama", "OpenAI", "Claude", "Grok", "Mistral", "DeepSeek"];

/** The flagged code line and the column range the caret annotation underlines. */
const CODE = { line: 8, before: "  return sig ", flagged: "===", after: " expected;" };
const NOTE = "critical: timing-unsafe comparison";

export default async function OpengraphImage() {
  const fonts = await loadOgFonts();
  const sans = fonts.length ? "Plex Sans" : undefined;
  const mono = fonts.length ? "Plex Mono" : undefined;
  const pad = " ".repeat(CODE.before.length);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: OG.bg,
          color: OG.fg,
          padding: "60px 72px",
          fontFamily: sans,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <OgMark size={44} />
          <div style={{ fontSize: 40, fontWeight: 500, letterSpacing: -1.8 }}>caret</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: -3,
              maxWidth: 900,
            }}
          >
            Reviews that point at the exact line.
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: mono,
              fontSize: 26,
              lineHeight: 1.5,
              whiteSpace: "pre",
            }}
          >
            <div style={{ display: "flex" }}>
              <span style={{ color: OG.muted, width: 48 }}>{CODE.line}</span>
              <span>{CODE.before + CODE.flagged + CODE.after}</span>
            </div>
            <div style={{ display: "flex", color: OG.amber }}>
              <span style={{ width: 48 }} />
              <span>{`${pad}${"^".repeat(CODE.flagged.length)} ${NOTE}`}</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${OG.border}`,
            paddingTop: 22,
            fontFamily: mono,
            fontSize: 20,
            color: OG.muted,
          }}
        >
          <div style={{ display: "flex", gap: 18 }}>
            {PROVIDERS.map((p) => (
              <div key={p} style={{ display: "flex" }}>
                {p}
              </div>
            ))}
          </div>
          <div style={{ display: "flex" }}>open source · MIT</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
