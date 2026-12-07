import { readFileSync } from "node:fs";
import { join } from "node:path";

// Fonts for generated images (the share image and the Apple icon). next/og needs
// font files, so the two display fonts are kept in src/assets/fonts with their licences.
const font = (file: string) => readFileSync(join(process.cwd(), "src/assets/fonts", file));

export const ogFonts = [
  { name: "Archivo", data: font("Archivo-Expanded-ExtraBold.ttf"), weight: 800 as const, style: "normal" as const },
  { name: "Plex Mono", data: font("IBMPlexMono-Medium.ttf"), weight: 500 as const, style: "normal" as const },
];

export const colors = { deck: "#1b1e24", line: "#3a3f4a", text: "#ece8df", muted: "#a5a9b4", amber: "#ffb224" };

/** The play mark, as in src/app/icon.svg, without its rounded background. */
export function PlayGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="4 6 24 20">
      <path d="M12 9.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 12 9.2Z" fill={colors.amber} />
      <rect x="6.5" y="9" width="2.6" height="14" rx="1.3" fill={colors.amber} opacity="0.55" />
    </svg>
  );
}
