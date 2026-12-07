// The Player's session setup and how it travels in the address bar. No React.

import { pairById, type Pair } from "@/data/pairs";
import { DEFAULT_LENGTH, DEFAULT_LEVERAGE, LENGTH_OPTIONS, LEVERAGE_OPTIONS } from "./engine";
import { clampStart, dateAt, indexOnOrAfter, isIsoDate, startBounds, type Series } from "./series";

export type PlayerConfig = {
  pairId: string;
  /** ISO date of the session's first day. */
  start: string;
  /** Days to play, or null to run to the end of the data. */
  length: number | null;
  blind: boolean;
  leverage: number;
  spreadPips: number;
};

/** What a query string asks for, before it is checked against a series. */
export type ConfigRequest = Partial<Omit<PlayerConfig, "start">> & { start?: string; startIndex?: number };

export function parseQuery(search: string): ConfigRequest {
  const q = new URLSearchParams(search);
  const out: ConfigRequest = {};

  const pair = pairById(q.get("pair"));
  if (pair) out.pairId = pair.id;

  const from = q.get("from");
  if (from && isIsoDate(from)) out.start = from;

  const at = q.get("at");
  if (at && /^[0-9a-z]{1,6}$/.test(at)) {
    out.startIndex = parseInt(at, 36);
    out.blind = true;
  }
  if (q.get("blind") === "1") out.blind = true;

  const days = q.get("days");
  if (days === "all") out.length = null;
  else if (days && (LENGTH_OPTIONS as readonly number[]).includes(Number(days))) out.length = Number(days);

  const lev = Number(q.get("lev"));
  if ((LEVERAGE_OPTIONS as readonly number[]).includes(lev)) out.leverage = lev;

  const spread = q.get("spread");
  if (spread !== null && spread !== "") {
    const value = Number(spread);
    if (Number.isFinite(value) && value >= 0 && value <= 500) out.spreadPips = value;
  }
  return out;
}

/** Turns a request into a config that is valid for this series: start snapped and clamped. */
export function resolveConfig(base: PlayerConfig, request: ConfigRequest, pair: Pair, series: Series): PlayerConfig {
  let index: number;
  if (typeof request.startIndex === "number") index = request.startIndex;
  else {
    const wanted = request.start ?? base.start;
    const found = indexOnOrAfter(series, wanted);
    index = found < 0 ? startBounds(series).max : found;
  }
  const pairChanged = pair.id !== base.pairId;
  return {
    pairId: pair.id,
    start: dateAt(series, clampStart(series, index)),
    length: request.length === undefined ? base.length : request.length,
    blind: request.blind ?? base.blind,
    leverage: request.leverage ?? base.leverage,
    spreadPips: request.spreadPips ?? (pairChanged ? pair.spread : base.spreadPips),
  };
}

export function defaultConfig(pair: Pair, start: string, length: number | null = DEFAULT_LENGTH): PlayerConfig {
  return { pairId: pair.id, start, length, blind: false, leverage: DEFAULT_LEVERAGE, spreadPips: pair.spread };
}

/**
 * The query string for a config, leaving out whatever matches the page's own default
 * so that an untouched Player keeps a clean address.
 */
export function buildQuery(config: PlayerConfig, pageDefault: PlayerConfig, pair: Pair, series: Series): string {
  const q = new URLSearchParams();
  if (config.pairId !== pageDefault.pairId) q.set("pair", config.pairId);
  if (config.blind) {
    q.set("at", clampStart(series, indexOnOrAfter(series, config.start)).toString(36));
  } else if (config.start !== pageDefault.start || config.pairId !== pageDefault.pairId) {
    q.set("from", config.start);
  }
  if (config.length !== pageDefault.length) q.set("days", config.length === null ? "all" : String(config.length));
  if (config.leverage !== DEFAULT_LEVERAGE) q.set("lev", String(config.leverage));
  if (config.spreadPips !== pair.spread) q.set("spread", String(config.spreadPips));
  const text = q.toString();
  return text ? `?${text}` : "";
}

/** A start index chosen at random, leaving room for the session to run its length. */
export function randomStart(series: Series, length: number | null, random: () => number = Math.random): number {
  const { min, max } = startBounds(series);
  const room = length === null ? max : Math.max(min, series.rates.length - 1 - length);
  const hi = Math.max(min, Math.min(max, room));
  return min + Math.floor(random() * (hi - min + 1));
}
