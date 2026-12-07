import { fmtDateShort, fmtMonth, fmtRate } from "@/lib/format";
import { areaPath, BOX, inBox, linePath, niceTicks, xOf, yOf, yScale } from "./chart-math";

export type ChartMarker = {
  /** Position within the visible window. */
  i: number;
  rate: number;
  kind: "buy" | "sell" | "exit";
};

export type ChartLevels = { entry?: number; stop?: number; target?: number | null };

type Props = {
  pairLabel: string;
  decimals: number;
  /** Visible rates, oldest first. */
  rates: number[];
  /** ISO date of each visible rate. */
  dates: string[];
  /** Number of points the plot is laid out for, so the line grows from the left as a window fills. */
  slots: number;
  ma20?: (number | null)[];
  ma50?: (number | null)[];
  levels?: ChartLevels;
  markers?: ChartMarker[];
  /** Hide dates: label the axis in days relative to the session start. */
  blind?: boolean;
  /** Position within the window of the session's first day (for blind labels). */
  startAt?: number;
};

/** Room kept free to the right of the newest point, in slots. */
const RIGHT_ROOM = 8;

/**
 * The Player's chart. A pure component with no hooks, so the server can draw the
 * first frame into the page's HTML and the browser can redraw it on every tick.
 * Lines live in a stretched SVG; labels and markers are HTML so text never scales.
 */
export function RateChart({ pairLabel, decimals, rates, dates, slots, ma20, ma50, levels, markers, blind, startAt }: Props) {
  const total = slots + RIGHT_ROOM;
  const levelValues = [levels?.stop, levels?.target, levels?.entry].filter((v): v is number => typeof v === "number");
  const scale = yScale(rates, levelValues);
  const ticks = niceTicks(scale.lo, scale.hi, 4).filter((t) => {
    const y = yOf(t, scale);
    return y > 40 && y < BOX - 40;
  });
  const lastIndex = rates.length - 1;
  const last = rates[lastIndex];
  const lastX = xOf(lastIndex, total);
  const lastY = yOf(last, scale);
  const pct = (n: number) => `${n / 10}%`;

  // One label per month start, thinned to at most five (every other one is hidden on narrow screens).
  const xLabels: { i: number; text: string }[] = [];
  if (blind) {
    const origin = startAt ?? lastIndex;
    for (let i = 0; i < rates.length; i++) {
      const rel = i - origin;
      if (rel % 30 === 0) xLabels.push({ i, text: rel === 0 ? "Day 0" : rel > 0 ? `+${rel}` : `−${-rel}` });
    }
  } else {
    for (let i = 1; i < dates.length; i++) {
      if (dates[i].slice(0, 7) !== dates[i - 1].slice(0, 7)) xLabels.push({ i, text: fmtMonth(dates[i]) });
    }
  }
  // Labels too close to either edge would be cut off, so they are left out.
  const fits = xLabels.filter((l) => {
    const x = xOf(l.i, total);
    return x > 0.07 * BOX && x < 0.95 * BOX;
  });
  const stride = Math.max(1, Math.ceil(fits.length / 5));
  const shownLabels = fits.filter((_, k) => k % stride === 0);

  const summary = blind
    ? `${pairLabel} daily rate, ${rates.length} days shown, dates hidden. Latest ${fmtRate(last, decimals)}.`
    : `${pairLabel} daily reference rate from ${fmtDateShort(dates[0])} to ${fmtDateShort(dates[lastIndex])}. Latest ${fmtRate(last, decimals)}.`;

  const levelLine = (value: number | null | undefined, color: string, dash: string) => {
    if (typeof value !== "number") return null;
    const y = yOf(value, scale);
    if (!inBox(y)) return null;
    return <line x1="0" x2={BOX} y1={y} y2={y} stroke={color} strokeWidth="1.25" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;
  };

  const levelTag = (value: number | null | undefined, text: string, className: string) => {
    if (typeof value !== "number") return null;
    const y = yOf(value, scale);
    if (!inBox(y)) return null;
    return (
      <span
        className={`absolute left-1.5 -translate-y-1/2 rounded-sm px-1 font-mono text-[0.62rem] font-semibold leading-4 ${className}`}
        style={{ top: pct(y) }}
      >
        {text} {fmtRate(value, decimals)}
      </span>
    );
  };

  return (
    <figure className="m-0">
      <div role="img" aria-label={summary} className="relative h-[250px] select-none xs:h-[280px] sm:h-[340px] lg:h-[380px]">
        {/* Plot area: leaves a gutter on the right for rates and below for dates. */}
        <div className="absolute inset-y-0 left-0 right-[4.4rem] bottom-6 overflow-hidden rounded-md border border-deck-line bg-[#15181d]">
          <svg viewBox={`0 0 ${BOX} ${BOX}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="trace-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#ffb224" stopOpacity="0.22" />
                <stop offset="1" stopColor="#ffb224" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <line key={t} x1="0" x2={BOX} y1={yOf(t, scale)} y2={yOf(t, scale)} stroke="#3a3f4a" strokeWidth="1" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={areaPath(rates, total, scale)} fill="url(#trace-fill)" />
            {ma50 ? <path d={linePath(ma50, total, scale)} fill="none" stroke="#a5a9b4" strokeWidth="1.25" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" /> : null}
            {ma20 ? <path d={linePath(ma20, total, scale)} fill="none" stroke="#a5a9b4" strokeWidth="1.25" vectorEffect="non-scaling-stroke" /> : null}
            {levelLine(levels?.entry, "#a5a9b4", "2 4")}
            {levelLine(levels?.stop, "#ff6b5e", "6 4")}
            {levelLine(levels?.target, "#36c27b", "6 4")}
            <path d={linePath(rates, total, scale)} fill="none" stroke="#ffb224" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {levelTag(levels?.stop, "Stop", "bg-down text-deck")}
          {levelTag(levels?.target, "Target", "bg-up text-deck")}

          {(markers ?? []).map((m, k) => {
            const y = yOf(m.rate, scale);
            if (!inBox(y)) return null;
            const glyph = m.kind === "buy" ? "▲" : m.kind === "sell" ? "▼" : "●";
            const tone = m.kind === "buy" ? "text-up" : m.kind === "sell" ? "text-down" : "text-deck-text";
            return (
              <span
                key={`${m.i}-${m.kind}-${k}`}
                aria-hidden="true"
                className={`absolute -translate-x-1/2 text-[0.7rem] leading-none ${tone} ${m.kind === "sell" ? "-translate-y-[130%]" : m.kind === "buy" ? "translate-y-[30%]" : "-translate-y-1/2"}`}
                style={{ left: pct(xOf(m.i, total)), top: pct(y) }}
              >
                {glyph}
              </span>
            );
          })}

          <span
            aria-hidden="true"
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber shadow-[0_0_0_4px_rgba(255,178,36,0.25)]"
            style={{ left: pct(lastX), top: pct(lastY) }}
          />
        </div>

        {/* Rate axis */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 bottom-6 w-[4.2rem] font-mono text-[0.7rem] text-deck-muted tnum">
          {ticks.map((t) => (
            <span key={t} className="absolute left-1.5 -translate-y-1/2" style={{ top: pct(yOf(t, scale)) }}>
              {fmtRate(t, decimals)}
            </span>
          ))}
          <span
            className="absolute left-0 -translate-y-1/2 rounded-sm bg-amber px-1.5 py-0.5 font-semibold text-ink"
            style={{ top: pct(Math.min(BOX - 30, Math.max(30, lastY))) }}
          >
            {fmtRate(last, decimals)}
          </span>
        </div>

        {/* Date axis */}
        <div aria-hidden="true" className="absolute bottom-0 left-0 right-[4.4rem] h-5 font-mono text-[0.68rem] text-deck-muted">
          {shownLabels.map((l, k) => (
            <span
              key={l.i}
              className={`absolute top-1 -translate-x-1/2 whitespace-nowrap ${k % 2 === 1 ? "hidden sm:inline" : ""}`}
              style={{ left: pct(xOf(l.i, total)) }}
            >
              {l.text}
            </span>
          ))}
        </div>
      </div>
      {ma20 || ma50 ? (
        <figcaption className="mt-1 flex gap-4 font-mono text-[0.7rem] text-deck-muted">
          {ma20 ? <span>— 20-day average</span> : null}
          {ma50 ? <span>- - 50-day average</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
