// Statistics for pair and scenario pages, computed from the series so no figure is typed by hand.

import { dateAt, indexOnOrAfter, indexOnOrBefore, type Series } from "./series";

export type Point = { index: number; date: string; rate: number };

export function pointAt(series: Series, index: number): Point {
  return { index, date: dateAt(series, index), rate: series.rates[index] };
}

export type RangeStats = { first: Point; last: Point; high: Point; low: Point; changePct: number; days: number };

export function rangeStats(series: Series, from = 0, to = series.rates.length - 1): RangeStats {
  let hi = from;
  let lo = from;
  for (let i = from; i <= to; i++) {
    if (series.rates[i] > series.rates[hi]) hi = i;
    if (series.rates[i] < series.rates[lo]) lo = i;
  }
  return {
    first: pointAt(series, from),
    last: pointAt(series, to),
    high: pointAt(series, hi),
    low: pointAt(series, lo),
    changePct: (series.rates[to] / series.rates[from] - 1) * 100,
    days: to - from + 1,
  };
}

export type DailyMove = { index: number; date: string; previousDate: string; from: number; to: number; pct: number };

export function dailyMove(series: Series, index: number): DailyMove {
  const from = series.rates[index - 1];
  const to = series.rates[index];
  return { index, date: dateAt(series, index), previousDate: dateAt(series, index - 1), from, to, pct: (to / from - 1) * 100 };
}

/** The largest moves from one published rate to the next, by absolute percentage. */
export function largestDailyMoves(series: Series, count = 10): DailyMove[] {
  const moves: DailyMove[] = [];
  for (let i = 1; i < series.rates.length; i++) moves.push(dailyMove(series, i));
  return moves.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct)).slice(0, count);
}

export type YearRow = {
  year: number;
  close: number;
  /** Change from the previous year's last rate (from the first rate, in the series' first year). */
  changePct: number;
  high: number;
  low: number;
  /** Average absolute change from one published rate to the next, in pips. */
  avgDailyPips: number;
  complete: boolean;
};

export function yearlyTable(series: Series, pip: number): YearRow[] {
  const rows: YearRow[] = [];
  const n = series.rates.length;
  let i = 0;
  while (i < n) {
    const year = Number(dateAt(series, i).slice(0, 4));
    let j = i;
    while (j + 1 < n && Number(dateAt(series, j + 1).slice(0, 4)) === year) j++;
    let high = -Infinity;
    let low = Infinity;
    let sum = 0;
    let moves = 0;
    for (let k = i; k <= j; k++) {
      const rate = series.rates[k];
      if (rate > high) high = rate;
      if (rate < low) low = rate;
      if (k > 0) {
        sum += Math.abs(rate - series.rates[k - 1]);
        moves++;
      }
    }
    const reference = i > 0 ? series.rates[i - 1] : series.rates[i];
    const lastMonth = Number(dateAt(series, j).slice(5, 7));
    rows.push({
      year,
      close: series.rates[j],
      changePct: (series.rates[j] / reference - 1) * 100,
      high,
      low,
      avgDailyPips: moves ? sum / moves / pip : 0,
      complete: j < n - 1 || lastMonth === 12,
    });
    i = j + 1;
  }
  return rows;
}

/** The rate on a date (or the next published day), for scenario tables. Null outside the series. */
export function pointOn(series: Series, iso: string): Point | null {
  const index = indexOnOrAfter(series, iso);
  return index < 0 ? null : pointAt(series, index);
}

export function changeBetween(series: Series, fromIso: string, toIso: string): { from: Point; to: Point; pct: number } | null {
  const a = indexOnOrAfter(series, fromIso);
  const b = indexOnOrBefore(series, toIso);
  if (a < 0 || b < 0 || b < a) return null;
  return { from: pointAt(series, a), to: pointAt(series, b), pct: (series.rates[b] / series.rates[a] - 1) * 100 };
}

/** The rates on each published day between two dates, inclusive. */
export function pointsBetween(series: Series, fromIso: string, toIso: string): Point[] {
  const a = indexOnOrAfter(series, fromIso);
  const b = indexOnOrBefore(series, toIso);
  if (a < 0 || b < 0) return [];
  const out: Point[] = [];
  for (let i = a; i <= b; i++) out.push(pointAt(series, i));
  return out;
}
