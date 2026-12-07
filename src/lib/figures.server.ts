// Rate figures for use inside page text. Every number about a rate that appears in a
// guide, a scenario or a trust page goes through these, so it is read from the dataset
// at build time and never typed by hand. A date that is not a published day is an error.

import { pairById, type Pair } from "@/data/pairs";
import { fmtNumber, fmtPct, fmtRate } from "./format";
import { getSeries } from "./rates.server";
import { dateAt, indexOnOrAfter, type Series } from "./series";
import { largestDailyMoves, pointAt, rangeStats, type Point, type RangeStats } from "./stats";

function load(pairId: string): { pair: Pair; series: Series } {
  const pair = pairById(pairId);
  if (!pair) throw new Error(`Unknown pair ${pairId}`);
  return { pair, series: getSeries(pair.id) };
}

/** Index of a published day. Throws when the date is not in the pair's series. */
export function indexOf(pairId: string, iso: string): number {
  const { series } = load(pairId);
  const index = indexOnOrAfter(series, iso);
  if (index < 0 || dateAt(series, index) !== iso) throw new Error(`${pairId} has no published rate on ${iso}`);
  return index;
}

/** The pair's rate on a published day. */
export function rate(pairId: string, iso: string): number {
  return load(pairId).series.rates[indexOf(pairId, iso)];
}

/** "1.0280" */
export function rateText(pairId: string, iso: string): string {
  return fmtRate(rate(pairId, iso), load(pairId).pair.decimals);
}

/** Percentage change between the rates on two published days. */
export function change(pairId: string, fromIso: string, toIso: string): number {
  return (rate(pairId, toIso) / rate(pairId, fromIso) - 1) * 100;
}

/** "−14.40%". With `abs`, the size of the move without a sign: "14.40%". */
export function changeText(pairId: string, fromIso: string, toIso: string, options: { abs?: boolean; decimals?: number } = {}): string {
  const value = change(pairId, fromIso, toIso);
  return fmtPct(options.abs ? Math.abs(value) : value, options.decimals ?? 2, !options.abs);
}

/** Percentage change from the previous published day to this one. */
export function dayMove(pairId: string, iso: string): number {
  const { series } = load(pairId);
  const index = indexOf(pairId, iso);
  if (index === 0) throw new Error(`${pairId} has no rate before ${iso}`);
  return (series.rates[index] / series.rates[index - 1] - 1) * 100;
}

export function dayMoveText(pairId: string, iso: string, options: { abs?: boolean; decimals?: number } = {}): string {
  const value = dayMove(pairId, iso);
  return fmtPct(options.abs ? Math.abs(value) : value, options.decimals ?? 2, !options.abs);
}

/** The distance between the rates on two published days, in pips, unsigned: "1,730". */
export function pipsText(pairId: string, fromIso: string, toIso: string): string {
  const { pair } = load(pairId);
  return fmtNumber(Math.abs(rate(pairId, toIso) - rate(pairId, fromIso)) / pair.pip, 0);
}

// ── Claims about records and ranges ─────────────────────────────────────────
// Text such as "the largest one-day move in the data" is written conditionally on
// these, so it disappears by itself if newer data ever makes it untrue.

/** High, low and change between two published days, inclusive. */
export function range(pairId: string, fromIso: string, toIso: string): RangeStats {
  return rangeStats(load(pairId).series, indexOf(pairId, fromIso), indexOf(pairId, toIso));
}

/** The same for a session of `days` published days starting on `startIso`. */
export function sessionRange(pairId: string, startIso: string, days: number): RangeStats {
  const { series } = load(pairId);
  const from = indexOf(pairId, startIso);
  return rangeStats(series, from, Math.min(series.rates.length - 1, from + days));
}

export function isLargestDailyMove(pairId: string, iso: string): boolean {
  return largestDailyMoves(load(pairId).series, 1)[0]?.date === iso;
}

export function isLargestDailyRise(pairId: string, iso: string): boolean {
  const moves = largestDailyMoves(load(pairId).series, 50).filter((m) => m.pct > 0);
  return moves[0]?.date === iso;
}

export function isLowestRate(pairId: string, iso: string): boolean {
  return rangeStats(load(pairId).series).low.date === iso;
}

export function isHighestRate(pairId: string, iso: string): boolean {
  return rangeStats(load(pairId).series).high.date === iso;
}

/** Published days with a rate below `level` between two published days, inclusive. */
export function daysBelow(pairId: string, level: number, fromIso: string, toIso: string): { count: number; first: Point; last: Point } | null {
  const { series } = load(pairId);
  const hits: number[] = [];
  for (let i = indexOf(pairId, fromIso); i <= indexOf(pairId, toIso); i++) if (series.rates[i] < level) hits.push(i);
  if (hits.length === 0) return null;
  return { count: hits.length, first: pointAt(series, hits[0]), last: pointAt(series, hits[hits.length - 1]) };
}

/** The most recent published day before `beforeIso` with a rate below `level`. */
export function lastBelowBefore(pairId: string, level: number, beforeIso: string): Point | null {
  const { series } = load(pairId);
  for (let i = indexOf(pairId, beforeIso) - 1; i >= 0; i--) if (series.rates[i] < level) return pointAt(series, i);
  return null;
}

/** The first published day after `afterIso` with a rate above `level`. */
export function firstAbove(pairId: string, level: number, afterIso: string): Point | null {
  const { series } = load(pairId);
  for (let i = indexOf(pairId, afterIso) + 1; i < series.rates.length; i++) if (series.rates[i] > level) return pointAt(series, i);
  return null;
}

/** Average absolute change from one published rate to the next between two published days, in pips. */
export function averageDailyPips(pairId: string, fromIso: string, toIso: string): number {
  const { pair, series } = load(pairId);
  const from = Math.max(1, indexOf(pairId, fromIso));
  const to = indexOf(pairId, toIso);
  let sum = 0;
  for (let i = from; i <= to; i++) sum += Math.abs(series.rates[i] - series.rates[i - 1]);
  return sum / (to - from + 1) / pair.pip;
}
