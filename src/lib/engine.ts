// The Player's simulation rules as pure functions. docs/SPEC.md section 3 is the reference;
// /methodology explains the same rules to visitors. No React, no I/O.

import { q2uAt, type Series } from "./series";

export const MICRO_LOT = 1000;
export const STANDARD_LOT = 100_000;
export const START_BALANCE = 10_000;
/** A position is closed out when equity falls to this share of its margin. */
export const CLOSE_OUT_LEVEL = 0.5;

export const LEVERAGE_OPTIONS = [1, 5, 10, 20, 30, 50, 100] as const;
export const DEFAULT_LEVERAGE = 30;
export const LENGTH_OPTIONS = [60, 125, 250, 500] as const;
export const DEFAULT_LENGTH = 250;
export const TARGET_OPTIONS = [1, 1.5, 2, 3, 5] as const;

export type Direction = 1 | -1;

export type Settings = {
  leverage: number;
  spreadPips: number;
  /** Pip size of the pair: 0.01 for yen-quoted pairs, 0.0001 otherwise. */
  pip: number;
};

export type Order = {
  direction: Direction;
  /** Percent of equity to lose if the stop is hit at its level. */
  riskPct: number;
  stopPips: number;
  /** Target as a multiple of the stop distance, or null for no target. */
  targetR: number | null;
};

export type Position = {
  direction: Direction;
  units: number;
  entryIndex: number;
  entryMid: number;
  entryPrice: number;
  stopPips: number;
  stop: number;
  target: number | null;
  targetR: number | null;
  margin: number;
  /** What the position loses, in dollars, if it closes exactly at the stop level. */
  riskUsd: number;
};

export type CloseReason = "manual" | "stop" | "target" | "closeout" | "end";

export type Trade = {
  direction: Direction;
  units: number;
  entryIndex: number;
  exitIndex: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  r: number;
  riskUsd: number;
  reason: CloseReason;
};

export type EndReason = "length" | "manual" | "data" | "wiped";

export type Session = {
  startIndex: number;
  endIndex: number;
  index: number;
  startBalance: number;
  balance: number;
  position: Position | null;
  trades: Trade[];
  /** Equity on each day from startIndex to index. */
  equity: number[];
  /** Days on which a position was held into the next rate. */
  exposureDays: number;
  ended: EndReason | null;
  /** Loss beyond the account balance that was written off at zero. */
  shortfall: number;
};

export type OrderError = "ended" | "position" | "last-day" | "risk" | "stop" | "too-small" | "margin";

export type OrderCheck =
  | {
      ok: true;
      rawUnits: number;
      units: number;
      riskUsd: number;
      margin: number;
      entryPrice: number;
      stop: number;
      target: number | null;
    }
  | { ok: false; code: OrderError; message: string };

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function halfSpread(settings: Settings): number {
  return (settings.spreadPips * settings.pip) / 2;
}

export function entryPriceFor(direction: Direction, mid: number, settings: Settings): number {
  return direction === 1 ? mid + halfSpread(settings) : mid - halfSpread(settings);
}

export function exitPriceFor(direction: Direction, mid: number, settings: Settings): number {
  return direction === 1 ? mid - halfSpread(settings) : mid + halfSpread(settings);
}

/** Units for a dollar risk and a stop distance, rounded down to whole micro lots. */
export function sizeUnits(riskUsd: number, stopPips: number, pip: number, q2u: number): { rawUnits: number; units: number } {
  const rawUnits = riskUsd / (stopPips * pip * q2u);
  if (!Number.isFinite(rawUnits) || rawUnits <= 0) return { rawUnits: 0, units: 0 };
  // The tolerance keeps an exact multiple (20,000.000000000004 or 19,999.999999999996) from losing a lot.
  const units = Math.floor(rawUnits / MICRO_LOT + 1e-9) * MICRO_LOT;
  return { rawUnits, units };
}

export function requiredMargin(units: number, mid: number, q2u: number, leverage: number): number {
  return (units * mid * q2u) / leverage;
}

export function newSession(series: Series, startIndex: number, lengthDays: number | null, startBalance = START_BALANCE): Session {
  const last = series.rates.length - 1;
  const start = Math.min(Math.max(0, startIndex), last);
  const end = lengthDays === null ? last : Math.min(last, start + lengthDays);
  return {
    startIndex: start,
    endIndex: end,
    index: start,
    startBalance,
    balance: startBalance,
    position: null,
    trades: [],
    equity: [startBalance],
    exposureDays: 0,
    ended: null,
    shortfall: 0,
  };
}

/** Profit or loss in dollars if the position were closed at this day's rate. */
export function openPnl(position: Position, series: Series, index: number, settings: Settings): number {
  const exit = exitPriceFor(position.direction, series.rates[index], settings);
  return position.direction * position.units * (exit - position.entryPrice) * q2uAt(series, index);
}

export function equityOf(session: Session, series: Series, settings: Settings): number {
  return session.balance + (session.position ? openPnl(session.position, series, session.index, settings) : 0);
}

function withLastEquity(session: Session, value: number): Session {
  const equity = session.equity.slice();
  equity[equity.length - 1] = value;
  return { ...session, equity };
}

export function checkOrder(session: Session, series: Series, settings: Settings, order: Order): OrderCheck {
  if (session.ended) return { ok: false, code: "ended", message: "This session has ended. Start a new one to trade." };
  if (session.position) return { ok: false, code: "position", message: "Close the open position before opening another." };
  if (session.index >= session.endIndex)
    return { ok: false, code: "last-day", message: "This is the last day of the session, so there is nothing left to trade." };
  if (!Number.isFinite(order.riskPct) || order.riskPct < 0.1 || order.riskPct > 100)
    return { ok: false, code: "risk", message: "Risk must be between 0.1% and 100% of the account." };
  if (!Number.isFinite(order.stopPips) || order.stopPips < 1 || order.stopPips > 10_000)
    return { ok: false, code: "stop", message: "Stop distance must be between 1 and 10,000 pips." };

  const mid = series.rates[session.index];
  const q2u = q2uAt(series, session.index);
  const { rawUnits, units } = sizeUnits((session.balance * order.riskPct) / 100, order.stopPips, settings.pip, q2u);
  if (units < MICRO_LOT)
    return {
      ok: false,
      code: "too-small",
      message: "This risk is too small for the smallest position (1,000 units). Raise the risk or tighten the stop.",
    };

  const margin = requiredMargin(units, mid, q2u, settings.leverage);
  if (margin > session.balance)
    return {
      ok: false,
      code: "margin",
      message: `This position needs ${usd(margin)} of margin and the account has ${usd(session.balance)}. Lower the risk, widen the stop or raise the leverage.`,
    };

  const distance = order.stopPips * settings.pip;
  return {
    ok: true,
    rawUnits,
    units,
    riskUsd: units * distance * q2u,
    margin,
    entryPrice: entryPriceFor(order.direction, mid, settings),
    stop: mid - order.direction * distance,
    target: order.targetR === null ? null : mid + order.direction * order.targetR * distance,
  };
}

export function openPosition(
  session: Session,
  series: Series,
  settings: Settings,
  order: Order,
): { session: Session; error: string | null } {
  const check = checkOrder(session, series, settings, order);
  if (!check.ok) return { session, error: check.message };
  const position: Position = {
    direction: order.direction,
    units: check.units,
    entryIndex: session.index,
    entryMid: series.rates[session.index],
    entryPrice: check.entryPrice,
    stopPips: order.stopPips,
    stop: check.stop,
    target: check.target,
    targetR: order.targetR,
    margin: check.margin,
    riskUsd: check.riskUsd,
  };
  const opened = { ...session, position };
  return { session: withLastEquity(opened, equityOf(opened, series, settings)), error: null };
}

export function closePosition(session: Session, series: Series, settings: Settings, reason: CloseReason): Session {
  const position = session.position;
  if (!position) return session;
  const pnl = openPnl(position, series, session.index, settings);
  const trade: Trade = {
    direction: position.direction,
    units: position.units,
    entryIndex: position.entryIndex,
    exitIndex: session.index,
    entryPrice: position.entryPrice,
    exitPrice: exitPriceFor(position.direction, series.rates[session.index], settings),
    pnl,
    r: position.riskUsd > 0 ? pnl / position.riskUsd : 0,
    riskUsd: position.riskUsd,
    reason,
  };
  let balance = session.balance + pnl;
  let shortfall = session.shortfall;
  let ended = session.ended;
  if (balance <= 0) {
    shortfall += -balance;
    balance = 0;
    ended = "wiped";
  }
  const closed: Session = { ...session, position: null, trades: [...session.trades, trade], balance, shortfall, ended };
  return withLastEquity(closed, balance);
}

/** Moves the session forward one published day and applies the daily checks in the order the spec gives. */
export function advance(session: Session, series: Series, settings: Settings): Session {
  if (session.ended) return session;
  if (session.index >= session.endIndex) return endSession(session, series, settings, "length");

  const held = session.position !== null;
  let next: Session = {
    ...session,
    index: session.index + 1,
    exposureDays: session.exposureDays + (held ? 1 : 0),
    equity: [...session.equity, session.balance],
  };

  const position = next.position;
  if (position) {
    const mid = series.rates[next.index];
    const equity = equityOf(next, series, settings);
    const beyondStop = position.direction === 1 ? mid <= position.stop : mid >= position.stop;
    const beyondTarget =
      position.target !== null && (position.direction === 1 ? mid >= position.target : mid <= position.target);
    if (equity <= CLOSE_OUT_LEVEL * position.margin) next = closePosition(next, series, settings, "closeout");
    else if (beyondStop) next = closePosition(next, series, settings, "stop");
    else if (beyondTarget) next = closePosition(next, series, settings, "target");
    else next = withLastEquity(next, equity);
  }

  if (next.ended) return next;
  if (next.index >= next.endIndex) return endSession(next, series, settings, "length");
  return next;
}

export function endSession(session: Session, series: Series, settings: Settings, reason: EndReason): Session {
  if (session.ended) return session;
  const closed = session.position ? closePosition(session, series, settings, "end") : session;
  if (closed.ended) return closed;
  const atLastDay = closed.index >= series.rates.length - 1;
  return { ...closed, ended: reason === "length" && atLastDay ? "data" : reason };
}

/**
 * A starting point for the stop: twice the average absolute daily change over the
 * previous 20 days, rounded to the nearest 5 pips, never below 10.
 */
export function suggestStopPips(series: Series, index: number, pip: number): number {
  const from = Math.max(1, index - 19);
  let sum = 0;
  let n = 0;
  for (let k = from; k <= index; k++) {
    sum += Math.abs(series.rates[k] - series.rates[k - 1]);
    n++;
  }
  if (n === 0) return 50;
  const pips = (2 * (sum / n)) / pip;
  return Math.max(10, Math.round(pips / 5) * 5);
}

export type Summary = {
  days: number;
  finalEquity: number;
  totalPnl: number;
  returnPct: number;
  trades: number;
  wins: number;
  losses: number;
  winRate: number | null;
  avgWinR: number | null;
  avgLossR: number | null;
  expectancyR: number | null;
  /** Gross profit divided by gross loss. Null with no trades; Infinity with wins and no losses. */
  profitFactor: number | null;
  maxDrawdownPct: number;
  longestLosingStreak: number;
  exposurePct: number;
  /** The pair's own change over the session, for context. */
  pairChangePct: number;
};

export function maxDrawdownPct(equity: number[]): number {
  let peak = equity[0] ?? 0;
  let worst = 0;
  for (const value of equity) {
    if (value > peak) peak = value;
    if (peak > 0) worst = Math.max(worst, (peak - value) / peak);
  }
  return worst * 100;
}

export function summarize(session: Session, series: Series): Summary {
  const finalEquity = session.equity[session.equity.length - 1];
  const wins = session.trades.filter((t) => t.pnl > 0);
  const losses = session.trades.filter((t) => t.pnl <= 0);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const grossWin = wins.reduce((a, t) => a + t.pnl, 0);
  const grossLoss = -losses.reduce((a, t) => a + t.pnl, 0);

  let streak = 0;
  let longest = 0;
  for (const t of session.trades) {
    streak = t.pnl <= 0 ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }

  const days = session.index - session.startIndex;
  const startRate = series.rates[session.startIndex];
  const endRate = series.rates[session.index];
  return {
    days,
    finalEquity,
    totalPnl: finalEquity - session.startBalance,
    returnPct: (finalEquity / session.startBalance - 1) * 100,
    trades: session.trades.length,
    wins: wins.length,
    losses: losses.length,
    winRate: session.trades.length ? (wins.length / session.trades.length) * 100 : null,
    avgWinR: mean(wins.map((t) => t.r)),
    avgLossR: mean(losses.map((t) => t.r)),
    expectancyR: mean(session.trades.map((t) => t.r)),
    profitFactor: session.trades.length === 0 ? null : grossLoss === 0 ? (grossWin > 0 ? Infinity : null) : grossWin / grossLoss,
    maxDrawdownPct: maxDrawdownPct(session.equity),
    longestLosingStreak: longest,
    exposurePct: days > 0 ? (session.exposureDays / days) * 100 : 0,
    pairChangePct: (endRate / startRate - 1) * 100,
  };
}
