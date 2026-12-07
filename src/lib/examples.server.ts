// Worked examples for page text, run through the same engine the Player uses, so the
// numbers printed on a page are the numbers the Player gives.

import { pairById, type Pair } from "@/data/pairs";
import { advance, newSession, openPosition, type Direction, type Position, type Trade } from "./engine";
import { indexOf } from "./figures.server";
import { getSeries } from "./rates.server";
import { dateAt } from "./series";

export type ExampleInput = {
  pairId: string;
  /** The published day the trade is opened on. */
  date: string;
  direction: Direction;
  riskPct: number;
  stopPips: number;
  targetR: number | null;
  leverage?: number;
  spreadPips?: number;
  /** Give up after this many days and report the trade as still open. Default 250. */
  maxDays?: number;
};

export type Example = {
  pair: Pair;
  position: Position;
  /** Null when neither the stop, the target nor a close-out was reached within `maxDays`. */
  trade: Trade | null;
  entryDate: string;
  exitDate: string | null;
  days: number | null;
  balanceAfter: number;
};

export function runExample(input: ExampleInput): Example {
  const pair = pairById(input.pairId);
  if (!pair) throw new Error(`Unknown pair ${input.pairId}`);
  const series = getSeries(pair.id);
  const settings = { leverage: input.leverage ?? 30, spreadPips: input.spreadPips ?? pair.spread, pip: pair.pip };
  const start = indexOf(pair.id, input.date);
  const opened = openPosition(newSession(series, start, null), series, settings, {
    direction: input.direction,
    riskPct: input.riskPct,
    stopPips: input.stopPips,
    targetR: input.targetR,
  });
  if (opened.error || !opened.session.position) throw new Error(`Example on ${input.date} could not be opened: ${opened.error}`);
  const position = opened.session.position;
  let session = opened.session;
  const limit = input.maxDays ?? 250;
  for (let i = 0; i < limit && session.trades.length === 0 && !session.ended; i++) session = advance(session, series, settings);
  const trade = session.trades[0] ?? null;
  return {
    pair,
    position,
    trade,
    entryDate: dateAt(series, start),
    exitDate: trade ? dateAt(series, trade.exitIndex) : null,
    days: trade ? trade.exitIndex - trade.entryIndex : null,
    balanceAfter: session.balance,
  };
}
