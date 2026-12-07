// Geometry for the rate chart. The SVG uses a 1000 × 1000 box stretched to its
// container, so every coordinate here is a share of the plot, not a pixel.

export const BOX = 1000;

/** Round tick values (steps of 1, 2, 2.5 or 5 times a power of ten) covering a range. */
export function niceTicks(lo: number, hi: number, target = 4): number[] {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const rough = span / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? 10 * power;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}

export type Scale = { lo: number; hi: number };

/**
 * The vertical range: the rates with a margin, widened to include stop and target
 * levels only while they sit within one span of the rates, so that a distant level
 * cannot flatten the line.
 */
export function yScale(values: number[], levels: number[] = []): Scale {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (!Number.isFinite(lo)) return { lo: 0, hi: 1 };
  const span = hi - lo || Math.abs(hi) * 0.01 || 1;
  for (const level of levels) {
    if (level < lo && lo - level <= span) lo = level;
    if (level > hi && level - hi <= span) hi = level;
  }
  const pad = (hi - lo || span) * 0.1;
  return { lo: lo - pad, hi: hi + pad };
}

/** 0 at the top of the box, 1000 at the bottom. */
export function yOf(value: number, scale: Scale): number {
  return BOX - ((value - scale.lo) / (scale.hi - scale.lo)) * BOX;
}

/** Horizontal position of slot `i` when the plot holds `slots` points plus room on the right. */
export function xOf(i: number, slots: number): number {
  return (i / Math.max(1, slots - 1)) * BOX;
}

const fix = (n: number) => Math.round(n * 10) / 10;

export function linePath(values: (number | null)[], slots: number, scale: Scale): string {
  let d = "";
  let pen = false;
  values.forEach((v, i) => {
    if (v === null) {
      pen = false;
      return;
    }
    d += `${pen ? "L" : "M"}${fix(xOf(i, slots))} ${fix(yOf(v, scale))}`;
    pen = true;
  });
  return d;
}

export function areaPath(values: number[], slots: number, scale: Scale): string {
  if (values.length < 2) return "";
  return `${linePath(values, slots, scale)}L${fix(xOf(values.length - 1, slots))} ${BOX}L0 ${BOX}Z`;
}

export function inBox(y: number): boolean {
  return y >= 0 && y <= BOX;
}
