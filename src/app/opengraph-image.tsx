import { ImageResponse } from "next/og";
import { pairs } from "@/data/pairs";
import { colors, ogFonts, PlayGlyph } from "@/lib/og.server";
import { dataset, getSeries } from "@/lib/rates.server";
import { site } from "@/site.config";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const W = size.width;
const CHART_H = 250;

/** The whole EUR/USD history, one point per 20 published days, as an SVG path. */
function trace() {
  const { rates } = getSeries("EURUSD");
  const points: number[] = [];
  for (let i = 0; i < rates.length; i += 20) points.push(rates[i]);
  points.push(rates[rates.length - 1]);
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const x = (i: number) => (i / (points.length - 1)) * (W - 150);
  const y = (v: number) => 24 + (1 - (v - lo) / (hi - lo)) * (CHART_H - 60);
  const line = points.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const end = { x: x(points.length - 1), y: y(points[points.length - 1]) };
  return { line, area: `${line} L${end.x.toFixed(1)} ${CHART_H} L0 ${CHART_H} Z`, end };
}

export default function OpengraphImage() {
  const { line, area, end } = trace();
  const first = dataset.firstDate.slice(0, 4);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: colors.deck, color: colors.text, fontFamily: "Archivo" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "56px 72px 0 72px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <PlayGlyph size={56} />
            <div style={{ marginLeft: 18, fontSize: 30, letterSpacing: 1, textTransform: "uppercase" }}>{site.name}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 44, fontSize: 68, lineHeight: 1.08 }}>
            <div>Press play on real</div>
            <div style={{ display: "flex" }}>
              <span style={{ color: colors.amber }}>exchange rates</span>
              <span>.</span>
            </div>
          </div>
          <div style={{ marginTop: 26, fontFamily: "Plex Mono", fontSize: 26, color: colors.muted }}>
            {`Free replay simulator · ${pairs.length} pairs · daily rates since ${first}`}
          </div>
        </div>
        <div style={{ display: "flex", position: "absolute", left: 0, bottom: 0, width: W, height: CHART_H }}>
          <svg width={W} height={CHART_H} viewBox={`0 0 ${W} ${CHART_H}`}>
            <defs>
              <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={colors.amber} stopOpacity="0.28" />
                <stop offset="1" stopColor={colors.amber} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill="url(#fill)" />
            <path d={line} fill="none" stroke={colors.amber} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={end.x} cy={end.y} r="16" fill={colors.amber} fillOpacity="0.25" />
            <circle cx={end.x} cy={end.y} r="8" fill={colors.amber} />
          </svg>
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts },
  );
}
