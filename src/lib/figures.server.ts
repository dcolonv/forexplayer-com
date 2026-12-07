// Rate figures for use inside page text. Every number about a rate that appears in a
// guide, a scenario or a trust page goes through these, so it is read from the dataset
// at build time and never typed by hand. A date that is not a published day is an error.

import { pairById, type Pair } from "@/data/pairs";
import { fmtNumber, fmtPct, fmtRate } from "./format";
import { getSeries } from "./rates.server";
import { dateAt, indexOnOrAfter, type Series } from "./series";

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
