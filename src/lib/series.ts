// A pair's daily series and the date arithmetic around it. No React, no I/O.

export const EPOCH = "1999-01-04";
const DAY_MS = 86_400_000;
const EPOCH_MS = Date.parse(`${EPOCH}T00:00:00Z`);

/** The shape of public/data/rates/<PAIR>.json, written by scripts/build-data.mjs. */
export type RawSeries = {
  pair: string;
  epoch: string;
  /** Days since the epoch for each published day. */
  d: number[];
  /** The pair's rate on each of those days. */
  r: number[];
  /** US dollars per one unit of the quote currency. Absent when the quote is USD. */
  q?: number[];
};

export type Series = {
  pair: string;
  offsets: number[];
  rates: number[];
  /** Null when the quote currency is USD (the factor is 1). */
  q2u: number[] | null;
};

/**
 * A slice of a series passed from the server to the Player so it can draw its first
 * frame in the page's HTML. The browser loads the full series afterwards.
 */
export type SeriesWindow = {
  pair: string;
  /** Index, in the full series, of the first element of the arrays below. */
  from: number;
  /** Length of the full series. */
  total: number;
  firstDate: string;
  lastDate: string;
  offsets: number[];
  rates: number[];
  q2u: number[] | null;
};

export function toSeries(raw: RawSeries): Series {
  return { pair: raw.pair, offsets: raw.d, rates: raw.r, q2u: raw.q ?? null };
}

export function offsetToIso(offset: number): string {
  return new Date(EPOCH_MS + offset * DAY_MS).toISOString().slice(0, 10);
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}

export function isoToOffset(iso: string): number {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - EPOCH_MS) / DAY_MS);
}

export function dateAt(series: Series, index: number): string {
  return offsetToIso(series.offsets[index]);
}

export function q2uAt(series: Series, index: number): number {
  return series.q2u ? series.q2u[index] : 1;
}

/**
 * Index of the first published day on or after the given date, so that a weekend
 * or holiday snaps forward. Returns -1 when the date is after the last day.
 */
export function indexOnOrAfter(series: Series, iso: string): number {
  const target = isoToOffset(iso);
  const { offsets } = series;
  let lo = 0;
  let hi = offsets.length - 1;
  if (offsets[hi] < target) return -1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (offsets[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Index of the last published day on or before the given date, or -1 when it is before the first. */
export function indexOnOrBefore(series: Series, iso: string): number {
  const target = isoToOffset(iso);
  const { offsets } = series;
  if (offsets[0] > target) return -1;
  let lo = 0;
  let hi = offsets.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] > target) hi = mid - 1;
    else lo = mid;
  }
  return lo;
}

/** Days of history shown on the chart before the first playable day. */
export const WINDOW = 180;
/** A session must leave at least this many days to play. */
export const MIN_PLAYABLE = 20;

/** First and last index a session may start on. */
export function startBounds(series: Series): { min: number; max: number } {
  return { min: Math.min(WINDOW, series.rates.length - 1), max: Math.max(0, series.rates.length - 1 - MIN_PLAYABLE) };
}

export function clampStart(series: Series, index: number): number {
  const { min, max } = startBounds(series);
  if (!Number.isFinite(index)) return min;
  return Math.min(max, Math.max(min, Math.round(index)));
}

/** Simple moving average ending at each index; null until enough days exist. */
export function movingAverage(values: number[], period: number, from: number, to: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = from; i <= to; i++) {
    if (i - period + 1 < 0) {
      out.push(null);
      continue;
    }
    let sum = 0;
    for (let k = i - period + 1; k <= i; k++) sum += values[k];
    out.push(sum / period);
  }
  return out;
}
