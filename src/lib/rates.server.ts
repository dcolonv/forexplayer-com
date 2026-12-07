// Server-side access to every pair's series, for pages that compute statistics at build time.
// Import this only from server components and tests: it pulls all 14 series into the bundle.
// The browser fetches one file at a time from /data/rates/<PAIR>.json instead.

import AUDJPY from "../../public/data/rates/AUDJPY.json";
import AUDUSD from "../../public/data/rates/AUDUSD.json";
import EURCHF from "../../public/data/rates/EURCHF.json";
import EURGBP from "../../public/data/rates/EURGBP.json";
import EURJPY from "../../public/data/rates/EURJPY.json";
import EURUSD from "../../public/data/rates/EURUSD.json";
import GBPJPY from "../../public/data/rates/GBPJPY.json";
import GBPUSD from "../../public/data/rates/GBPUSD.json";
import NZDUSD from "../../public/data/rates/NZDUSD.json";
import USDCAD from "../../public/data/rates/USDCAD.json";
import USDCHF from "../../public/data/rates/USDCHF.json";
import USDJPY from "../../public/data/rates/USDJPY.json";
import USDMXN from "../../public/data/rates/USDMXN.json";
import USDZAR from "../../public/data/rates/USDZAR.json";
import latest from "@/data/generated/latest.json";
import { dateAt, toSeries, WINDOW, type RawSeries, type Series } from "./series";

const raw: Record<string, RawSeries> = {
  AUDJPY,
  AUDUSD,
  EURCHF,
  EURGBP,
  EURJPY,
  EURUSD,
  GBPJPY,
  GBPUSD,
  NZDUSD,
  USDCAD,
  USDCHF,
  USDJPY,
  USDMXN,
  USDZAR,
};

const cache = new Map<string, Series>();

export function getSeries(pairId: string): Series {
  const hit = cache.get(pairId);
  if (hit) return hit;
  const source = raw[pairId];
  if (!source) throw new Error(`No rate series for ${pairId}`);
  const series = toSeries(source);
  cache.set(pairId, series);
  return series;
}

export const dataset = {
  firstDate: latest.firstDate,
  lastDate: latest.date,
  days: latest.days,
  perEuro: latest.perEuro as Record<string, number>,
  sourceUrl: latest.source,
};

/**
 * The slice of a series the Player needs to draw its first frame on the server:
 * the chart window ending at `index`. The browser loads the full series afterwards.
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

export function seriesWindow(series: Series, index: number, before = WINDOW): SeriesWindow {
  const from = Math.max(0, index - before);
  const to = index + 1;
  return {
    pair: series.pair,
    from,
    total: series.rates.length,
    firstDate: dateAt(series, 0),
    lastDate: dateAt(series, series.rates.length - 1),
    offsets: series.offsets.slice(from, to),
    rates: series.rates.slice(from, to),
    q2u: series.q2u ? series.q2u.slice(from, to) : null,
  };
}
