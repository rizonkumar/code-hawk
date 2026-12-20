import { CARET_PATHS } from "@/components/brand/logo";

/** Static brand colors for next/og images (CSS variables are not available there). */
export const OG = {
  bg: "#1a1714",
  surface: "#221e1a",
  border: "#36302a",
  fg: "#efebe4",
  muted: "#a49c91",
  amber: "#f2b24c",
} as const;

/** The caret mark as plain SVG for Satori/ImageResponse. */
export function OgMark({
  size,
  fg = OG.fg,
  spot = OG.amber,
}: {
  size: number;
  fg?: string;
  spot?: string;
}) {
  const { x, y, size: s } = CARET_PATHS.spot;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d={CARET_PATHS.caret} fill={fg} />
      <rect x={x} y={y} width={s} height={s} fill={spot} />
    </svg>
  );
}

type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 600;
  style: "normal";
};

/**
 * Loads IBM Plex from Google Fonts as TTF for Satori. Returns [] on any failure
 * (offline build, blocked network) so the image still renders with the default font.
 */
export async function loadOgFonts(): Promise<OgFont[]> {
  const specs = [
    { family: "IBM Plex Sans", name: "Plex Sans", weight: 500 as const },
    { family: "IBM Plex Sans", name: "Plex Sans", weight: 600 as const },
    { family: "IBM Plex Mono", name: "Plex Mono", weight: 400 as const },
  ];
  try {
    return await Promise.all(
      specs.map(async ({ family, name, weight }) => {
        const css = await fetch(
          `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`,
        ).then((r) => r.text());
        const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
        if (!url) throw new Error("font url not found");
        const data = await fetch(url).then((r) => r.arrayBuffer());
        return { name, data, weight, style: "normal" as const };
      }),
    );
  } catch {
    return [];
  }
}
