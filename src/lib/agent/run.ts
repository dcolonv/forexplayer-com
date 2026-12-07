// Agent sessions: the Player's engine driven one request at a time. Nothing is kept on the
// server between requests. The token carries the setup and every action taken, and each
// request replays them through the same engine functions the Player uses, so an agent's
// results follow exactly the rules on /methodology. docs/SPEC.md section 3c is the reference.

import { randomInt } from "node:crypto";
import { defaultPair, pairById, pairs, type Pair } from "@/data/pairs";
import { scenarios } from "@/data/scenarios";
import {
  advance,
  checkOrder,
  closePosition,
  DEFAULT_LEVERAGE,
  endSession,
  entryPriceFor,
  equityOf,
  exitPriceFor,
  newSession,
  openPnl,
  openPosition,
  summarize,
  type Direction,
  type EndReason,
  type Session,
  type Settings,
  type Trade,
} from "@/lib/engine";
import { getSeries } from "@/lib/rates.server";
import { dateAt, indexOnOrAfter, isIsoDate, type Series } from "@/lib/series";
import { ACTION_CODE, decodeToken, encodeToken, TokenError, type LoggedAction, type RunSetup, type RunState } from "./token";

export const LIMITS = {
  minDays: 20,
  maxDays: 1000,
  defaultDays: 250,
  maxHistory: 1000,
  defaultHistory: 180,
  /** Positions opened in one session. Keeps tokens and run links a manageable length. */
  maxTrades: 300,
  maxStepDays: 1000,
} as const;

/** A request the API refuses, with the HTTP status and a code a program can branch on. */
export class AgentError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

// ── Requests ────────────────────────────────────────────────────────────────

export type StartRequest = {
  pair?: string;
  scenario?: string;
  start?: string;
  days?: number;
  blind?: boolean;
  seed?: number;
  leverage?: number;
  spreadPips?: number;
  history?: number;
};

export type AgentAction =
  | { type: "hold" }
  | { type: "close" }
  | { type: "end" }
  | { type: "buy" | "sell"; riskPct: number; stopPips?: number; stopPct?: number; targetR?: number | null };

export type StepRequest = { token: string; action?: AgentAction; days?: number };

// ── Responses ───────────────────────────────────────────────────────────────

export type RatePoint = { day: number; date?: string; rate: number };

export type PositionView = {
  side: "long" | "short";
  units: number;
  lots: number;
  openedDay: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number | null;
  riskAtStop: number;
  margin: number;
  openResult: number;
  openR: number;
};

export type RunEvent =
  | ({ type: "opened"; day: number } & Omit<PositionView, "openedDay" | "openResult" | "openR">)
  | { type: "closed"; day: number; side: "long" | "short"; closedBy: Trade["reason"]; price: number; result: number; r: number }
  | { type: "ended"; day: number; reason: EndReason };

export type TradeRow = {
  side: "long" | "short";
  units: number;
  openedDay: number;
  closedDay: number;
  openedOn: string;
  closedOn: string;
  entryPrice: number;
  exitPrice: number;
  result: number;
  r: number;
  closedBy: Trade["reason"];
};

export type RunReport = {
  pair: string;
  scenario: string | null;
  blind: boolean;
  startDate: string;
  endDate: string;
  days: number;
  endedBy: EndReason;
  startBalance: number;
  finalEquity: number;
  result: number;
  returnPct: number;
  /** The pair's own change over the same days, for comparison. */
  pairChangePct: number;
  trades: number;
  wins: number;
  losses: number;
  winRatePct: number | null;
  avgWinR: number | null;
  avgLossR: number | null;
  expectancyR: number | null;
  profitFactor: number | "no losses" | null;
  maxDrawdownPct: number;
  longestLosingStreak: number;
  exposurePct: number;
  /** A loss beyond the balance, set to zero as negative balance protection would. */
  writtenOff: number;
  tradeList: TradeRow[];
};

export type RunResponse = {
  token: string;
  session: {
    pair: string | null;
    scenario: string | null;
    blind: boolean;
    days: number;
    startDate: string | null;
    leverage: number;
    spreadPips: number | null;
    pip: number | null;
    startBalance: number;
    accountCurrency: "USD";
    prices: string;
  };
  observation: {
    day: number;
    daysLeft: number;
    date: string | null;
    price: { mid: number; bid: number; ask: number };
    /** Rates published since the previous response; on the first, the history and day 0. */
    rates: RatePoint[];
    account: { balance: number; equity: number; openResult: number; marginUsed: number };
    position: PositionView | null;
  };
  events: RunEvent[];
  done: boolean;
  report: RunReport | null;
  /** A page that shows the finished run. Only once the session has ended. */
  runUrl: string | null;
};

// ── Replay ──────────────────────────────────────────────────────────────────

type Context = { setup: RunSetup; pair: Pair; series: Series; settings: Settings };

function contextOf(setup: RunSetup): Context {
  const pair = pairs[setup.pair];
  if (!pair) throw new TokenError("unknown pair in token");
  const series = getSeries(pair.id);
  if (setup.start + setup.days > series.rates.length - 1 || setup.days < 1) throw new TokenError("token does not fit the data");
  return { setup, pair, series, settings: { leverage: setup.leverage, spreadPips: setup.spread / 10, pip: pair.pip } };
}

function orderOf(a: LoggedAction) {
  return {
    direction: (a.code === ACTION_CODE.buy ? 1 : -1) as Direction,
    riskPct: a.risk / 100,
    stopPips: a.stop / 100,
    targetR: a.target === 0 ? null : a.target / 100,
  };
}

/** Applies one logged action on the current day. Returns an error message when the engine refuses it. */
function apply(session: Session, ctx: Context, a: LoggedAction): { session: Session; error: string | null } {
  const { series, settings } = ctx;
  switch (a.code) {
    case ACTION_CODE.buy:
    case ACTION_CODE.sell:
      return openPosition(session, series, settings, orderOf(a));
    case ACTION_CODE.close:
      return session.position ? { session: closePosition(session, series, settings, "manual"), error: null } : { session, error: "no position" };
    case ACTION_CODE.end:
      return { session: endSession(session, series, settings, "manual"), error: null };
  }
}

function advanceTo(session: Session, ctx: Context, day: number): Session {
  let s = session;
  while (!s.ended && s.index - s.startIndex < day) s = advance(s, ctx.series, ctx.settings);
  return s;
}

function replay(state: RunState): { ctx: Context; session: Session } {
  const ctx = contextOf(state.setup);
  let session = newSession(ctx.series, state.setup.start, state.setup.days);
  for (const a of state.actions) {
    session = advanceTo(session, ctx, a.day);
    if (session.ended || session.index - session.startIndex !== a.day) throw new TokenError("token does not replay");
    const done = apply(session, ctx, a);
    if (done.error) throw new TokenError("token does not replay");
    session = done.session;
  }
  session = advanceTo(session, ctx, state.day);
  if (session.index - session.startIndex !== state.day) throw new TokenError("token does not replay");
  return { ctx, session };
}

/** Reads a token into the session it describes. Exported for the run page. */
export function openRun(token: string): { state: RunState; ctx: Context; session: Session } {
  const state = decodeToken(token);
  const { ctx, session } = replay(state);
  return { state, ctx, session };
}

// ── Views ───────────────────────────────────────────────────────────────────

const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;
const money = (n: number) => round(n, 2);
const sideOf = (d: Direction) => (d === 1 ? "long" : "short");

/** Prices as the agent sees them: the rate, or in blind mode an index where day 0 is 100. */
function priceView(ctx: Context): (rate: number) => number {
  if (!ctx.setup.blind) return (rate) => round(rate, 6);
  const base = ctx.series.rates[ctx.setup.start];
  return (rate) => round((rate / base) * 100, 4);
}

function positionView(session: Session, ctx: Context): PositionView | null {
  const p = session.position;
  if (!p) return null;
  const px = priceView(ctx);
  const open = openPnl(p, ctx.series, session.index, ctx.settings);
  return {
    side: sideOf(p.direction),
    units: p.units,
    lots: p.units / 100_000,
    openedDay: p.entryIndex - session.startIndex,
    entryPrice: px(p.entryPrice),
    stopPrice: px(p.stop),
    targetPrice: p.target === null ? null : px(p.target),
    riskAtStop: money(p.riskUsd),
    margin: money(p.margin),
    openResult: money(open),
    openR: round(open / p.riskUsd, 2),
  };
}

function report(session: Session, ctx: Context): RunReport {
  const s = summarize(session, ctx.series);
  const { series, pair, setup } = ctx;
  const decimals = pair.decimals + 2;
  return {
    pair: pair.label,
    scenario: setup.scenario ? scenarios[setup.scenario - 1].slug : null,
    blind: setup.blind,
    startDate: dateAt(series, session.startIndex),
    endDate: dateAt(series, session.index),
    days: s.days,
    endedBy: session.ended ?? "manual",
    startBalance: session.startBalance,
    finalEquity: money(s.finalEquity),
    result: money(s.totalPnl),
    returnPct: round(s.returnPct, 2),
    pairChangePct: round(s.pairChangePct, 2),
    trades: s.trades,
    wins: s.wins,
    losses: s.losses,
    winRatePct: s.winRate === null ? null : round(s.winRate, 1),
    avgWinR: s.avgWinR === null ? null : round(s.avgWinR, 2),
    avgLossR: s.avgLossR === null ? null : round(s.avgLossR, 2),
    expectancyR: s.expectancyR === null ? null : round(s.expectancyR, 2),
    profitFactor: s.profitFactor === null ? null : Number.isFinite(s.profitFactor) ? round(s.profitFactor, 2) : "no losses",
    maxDrawdownPct: round(s.maxDrawdownPct, 2),
    longestLosingStreak: s.longestLosingStreak,
    exposurePct: round(s.exposurePct, 1),
    writtenOff: money(session.shortfall),
    tradeList: session.trades.map((t) => ({
      side: sideOf(t.direction),
      units: t.units,
      openedDay: t.entryIndex - session.startIndex,
      closedDay: t.exitIndex - session.startIndex,
      openedOn: dateAt(series, t.entryIndex),
      closedOn: dateAt(series, t.exitIndex),
      entryPrice: round(t.entryPrice, decimals),
      exitPrice: round(t.exitPrice, decimals),
      result: money(t.pnl),
      r: round(t.r, 2),
      closedBy: t.reason,
    })),
  };
}

function respond(state: RunState, ctx: Context, session: Session, fromIndex: number, events: RunEvent[], origin: string): RunResponse {
  const { setup, series, pair, settings } = ctx;
  const px = priceView(ctx);
  const mid = series.rates[session.index];
  const rates: RatePoint[] = [];
  for (let i = Math.max(0, fromIndex); i <= session.index; i++) {
    const point: RatePoint = { day: i - session.startIndex, rate: px(series.rates[i]) };
    if (!setup.blind) point.date = dateAt(series, i);
    rates.push(point);
  }
  const equity = equityOf(session, series, settings);
  const token = encodeToken(state);
  const done = session.ended !== null;
  return {
    token,
    session: {
      pair: setup.blind ? null : pair.label,
      scenario: setup.blind || !setup.scenario ? null : scenarios[setup.scenario - 1].slug,
      blind: setup.blind,
      days: session.endIndex - session.startIndex,
      startDate: setup.blind ? null : dateAt(series, session.startIndex),
      leverage: settings.leverage,
      spreadPips: setup.blind ? null : settings.spreadPips,
      pip: setup.blind ? null : pair.pip,
      startBalance: session.startBalance,
      accountCurrency: "USD",
      prices: setup.blind
        ? "Index: every price is divided by the mid rate on day 0 and multiplied by 100."
        : `${pair.label} rate: ${pair.quote} per one ${pair.base}.`,
    },
    observation: {
      day: session.index - session.startIndex,
      daysLeft: session.endIndex - session.index,
      date: setup.blind ? null : dateAt(series, session.index),
      price: { mid: px(mid), bid: px(exitPriceFor(1, mid, settings)), ask: px(entryPriceFor(1, mid, settings)) },
      rates,
      account: {
        balance: money(session.balance),
        equity: money(equity),
        openResult: money(equity - session.balance),
        marginUsed: money(session.position?.margin ?? 0),
      },
      position: positionView(session, ctx),
    },
    events,
    done,
    report: done ? report(session, ctx) : null,
    runUrl: done ? `${origin}/agents/run?t=${token}` : null,
  };
}

// ── Start ───────────────────────────────────────────────────────────────────

/** A small seeded generator, so a seed always draws the same pair and start. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function findPair(text: string): number {
  const id = pairById(text)?.id;
  const index = pairs.findIndex((p) => p.id === id);
  if (index < 0) throw new AgentError(400, "unknown_pair", `Unknown pair "${text}". Use one of: ${pairs.map((p) => p.label).join(", ")}, or "random".`);
  return index;
}

export function startRun(request: StartRequest, origin: string): RunResponse {
  const random = seeded(request.seed ?? randomInt(2 ** 31 - 1));
  const blind = request.blind ?? false;
  let pairIndex: number;
  let startIso: string | undefined;
  let days = request.days ?? LIMITS.defaultDays;
  let scenario = 0;

  if (request.scenario !== undefined) {
    const i = scenarios.findIndex((s) => s.slug === request.scenario);
    if (i < 0)
      throw new AgentError(400, "unknown_scenario", `Unknown scenario "${request.scenario}". Use one of: ${scenarios.map((s) => s.slug).join(", ")}.`);
    if (request.pair !== undefined || request.start !== undefined)
      throw new AgentError(400, "bad_request", "A scenario sets the pair and the start date. Leave out pair and start, or leave out scenario.");
    const s = scenarios[i];
    pairIndex = findPair(s.pairId);
    startIso = s.start;
    days = request.days ?? s.length;
    scenario = i + 1;
  } else {
    const wanted = request.pair ?? (blind ? "random" : defaultPair.id);
    pairIndex = wanted === "random" ? Math.floor(random() * pairs.length) : findPair(wanted);
    if (request.start !== undefined && request.start !== "random") {
      if (!isIsoDate(request.start)) throw new AgentError(400, "bad_request", `start must be a date as YYYY-MM-DD, or "random".`);
      startIso = request.start;
    }
  }

  const pair = pairs[pairIndex];
  const series = getSeries(pair.id);
  const last = series.rates.length - 1;
  const historyWanted = request.history ?? LIMITS.defaultHistory;

  let start: number;
  if (startIso === undefined) {
    // A random start leaves room for the history before it and the whole session after it.
    const lo = historyWanted;
    const hi = Math.max(lo, last - days);
    start = lo + Math.floor(random() * (hi - lo + 1));
  } else {
    start = indexOnOrAfter(series, startIso);
    if (start < 0 || last - start < LIMITS.minDays)
      throw new AgentError(
        400,
        "start_out_of_range",
        `The data for ${pair.label} runs from ${dateAt(series, 0)} to ${dateAt(series, last)}, and a session needs at least ${LIMITS.minDays} days after its start. The latest start is ${dateAt(series, last - LIMITS.minDays)}.`,
      );
  }
  days = Math.min(days, last - start);

  const setup: RunSetup = {
    pair: pairIndex,
    start,
    days,
    leverage: request.leverage ?? DEFAULT_LEVERAGE,
    spread: Math.round((request.spreadPips ?? pair.spread) * 10),
    blind,
    history: Math.min(historyWanted, start),
    scenario,
  };
  const state: RunState = { setup, day: 0, actions: [] };
  const { ctx, session } = replay(state);
  return respond(state, ctx, session, start - setup.history, [], origin);
}

// ── Step ────────────────────────────────────────────────────────────────────

function toLogged(action: Extract<AgentAction, { type: "buy" | "sell" }>, day: number, session: Session, ctx: Context): LoggedAction {
  const { setup, pair, series } = ctx;
  if (action.stopPips !== undefined && action.stopPct !== undefined)
    throw new AgentError(400, "bad_request", "Give the stop as stopPips or as stopPct, not both.");
  if (setup.blind && action.stopPips !== undefined)
    throw new AgentError(400, "bad_request", "In blind mode pips are hidden: give the stop as stopPct, a percentage of today's mid price.");
  let stopPips: number;
  if (action.stopPips !== undefined) stopPips = action.stopPips;
  else if (action.stopPct !== undefined) stopPips = ((action.stopPct / 100) * series.rates[session.index]) / pair.pip;
  else throw new AgentError(400, "bad_request", "An order needs a stop: stopPips, or stopPct as a percentage of today's mid price.");
  return {
    day,
    code: action.type === "buy" ? ACTION_CODE.buy : ACTION_CODE.sell,
    risk: Math.round(action.riskPct * 100),
    stop: Math.round(stopPips * 100),
    target: action.targetR === undefined || action.targetR === null ? 0 : Math.round(action.targetR * 100),
  };
}

export function stepRun(request: StepRequest, origin: string): RunResponse {
  let opened: ReturnType<typeof openRun>;
  try {
    opened = openRun(request.token);
  } catch (error) {
    if (error instanceof TokenError)
      throw new AgentError(400, "invalid_token", `This token cannot be used: ${error.message}. Send the token from the last response, unchanged.`);
    throw error;
  }
  const { state, ctx } = opened;
  let session = opened.session;
  const action: AgentAction = request.action ?? { type: "hold" };
  const days = request.days ?? 1;

  if (session.ended) {
    if (action.type === "hold" || action.type === "end") return respond(state, ctx, session, session.index + 1, [], origin);
    throw new AgentError(409, "session_ended", "This session has ended. Its report is in the response to a hold; start a new session to trade.");
  }

  const fromIndex = session.index + 1;
  const tradesBefore = session.trades.length;
  const day = session.index - session.startIndex;
  const events: RunEvent[] = [];
  const actions = [...state.actions];

  if (action.type === "buy" || action.type === "sell") {
    const opens = session.trades.length + (session.position ? 1 : 0);
    if (opens >= LIMITS.maxTrades)
      throw new AgentError(422, "trade_limit", `A session can open at most ${LIMITS.maxTrades} positions. End this one and start another.`);
    const logged = toLogged(action, day, session, ctx);
    const check = checkOrder(session, ctx.series, ctx.settings, orderOf(logged));
    if (!check.ok) {
      const message =
        ctx.setup.blind && check.code === "stop" ? "The stop is too close to the price or too far from it. Change stopPct." : check.message;
      throw new AgentError(422, `order_${check.code}`, message);
    }
    session = apply(session, ctx, logged).session;
    actions.push(logged);
    const view = positionView(session, ctx);
    if (view) {
      events.push({
        type: "opened",
        day,
        side: view.side,
        units: view.units,
        lots: view.lots,
        entryPrice: view.entryPrice,
        stopPrice: view.stopPrice,
        targetPrice: view.targetPrice,
        riskAtStop: view.riskAtStop,
        margin: view.margin,
      });
    }
  } else if (action.type === "close") {
    if (!session.position) throw new AgentError(422, "no_position", "There is no open position to close.");
    actions.push({ day, code: ACTION_CODE.close, risk: 0, stop: 0, target: 0 });
    session = closePosition(session, ctx.series, ctx.settings, "manual");
  } else if (action.type === "end") {
    actions.push({ day, code: ACTION_CODE.end, risk: 0, stop: 0, target: 0 });
    session = endSession(session, ctx.series, ctx.settings, "manual");
  }

  if (action.type !== "end") for (let k = 0; k < days && !session.ended; k++) session = advance(session, ctx.series, ctx.settings);

  const px = priceView(ctx);
  for (const t of session.trades.slice(tradesBefore)) {
    events.push({
      type: "closed",
      day: t.exitIndex - session.startIndex,
      side: sideOf(t.direction),
      closedBy: t.reason,
      price: px(t.exitPrice),
      result: money(t.pnl),
      r: round(t.r, 2),
    });
  }
  if (session.ended) events.push({ type: "ended", day: session.index - session.startIndex, reason: session.ended });

  const next: RunState = { setup: state.setup, day: session.index - session.startIndex, actions };
  return respond(next, ctx, session, fromIndex, events, origin);
}
