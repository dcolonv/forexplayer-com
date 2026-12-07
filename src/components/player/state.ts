// The Player's state machine. Pure, so it can be tested without a browser.

import type { Pair } from "@/data/pairs";
import {
  advance,
  closePosition,
  endSession,
  newSession,
  openPosition,
  suggestStopPips,
  type Direction,
  type Session,
  type Settings,
  type Trade,
} from "@/lib/engine";
import { fmtDateShort, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { resolveConfig, type ConfigRequest, type PlayerConfig } from "@/lib/player-config";
import { dateAt, indexOnOrAfter, type Series } from "@/lib/series";

export const SPEEDS = [1, 2, 5, 10] as const;

export type PlayerState = {
  pair: Pair | null;
  series: Series | null;
  config: PlayerConfig;
  session: Session | null;
  playing: boolean;
  /** Days per second. */
  speed: number;
  riskPct: string;
  stopPips: string;
  targetR: number | null;
  /** Why the last order was refused. */
  error: string | null;
  /** The latest event, read out by a live region. */
  notice: string | null;
  ma20: boolean;
  ma50: boolean;
  loadFailed: boolean;
  /** A pair whose data is being fetched. */
  pendingPair: string | null;
};

export type PlayerAction =
  | { type: "loaded"; pair: Pair; series: Series; request: ConfigRequest }
  | { type: "load-failed" }
  | { type: "request-pair"; pairId: string }
  | { type: "setup"; request: ConfigRequest }
  | { type: "settings"; leverage?: number; spreadPips?: number }
  | { type: "tick" }
  | { type: "step"; days: number }
  | { type: "toggle" }
  | { type: "pause" }
  | { type: "speed"; value: number }
  | { type: "field"; name: "riskPct" | "stopPips"; value: string }
  | { type: "target"; value: number | null }
  | { type: "open"; direction: Direction }
  | { type: "close" }
  | { type: "end" }
  | { type: "restart" }
  | { type: "overlay"; name: "ma20" | "ma50"; value: boolean };

export function initialState(config: PlayerConfig): PlayerState {
  return {
    pair: null,
    series: null,
    config,
    session: null,
    playing: false,
    speed: 2,
    riskPct: "1",
    stopPips: "",
    targetR: 2,
    error: null,
    notice: null,
    ma20: false,
    ma50: false,
    loadFailed: false,
    pendingPair: null,
  };
}

export function settingsOf(state: { config: PlayerConfig; pair: Pair }): Settings {
  return { leverage: state.config.leverage, spreadPips: state.config.spreadPips, pip: state.pair.pip };
}

function begin(state: PlayerState, pair: Pair, series: Series, config: PlayerConfig): PlayerState {
  const startIndex = indexOnOrAfter(series, config.start);
  return {
    ...state,
    pair,
    series,
    config,
    session: newSession(series, startIndex, config.length),
    playing: false,
    stopPips: String(suggestStopPips(series, startIndex, pair.pip)),
    error: null,
    notice: null,
    loadFailed: false,
    pendingPair: null,
  };
}

const reasonText: Record<Trade["reason"], string> = {
  manual: "Closed",
  stop: "Stop reached",
  target: "Target reached",
  closeout: "Margin close-out",
  end: "Closed at the end of the session",
};

export function describeTrade(trade: Trade, series: Series, pair: Pair, session: Session, blind: boolean): string {
  const when = blind ? `day ${trade.exitIndex - session.startIndex}` : fmtDateShort(dateAt(series, trade.exitIndex));
  return `${reasonText[trade.reason]} on ${when}: out at ${fmtRate(trade.exitPrice, pair.decimals)}, ${fmtSignedMoney(trade.pnl)} (${fmtR(trade.r)}).`;
}

function withTradeNotice(state: PlayerState, before: Session, after: Session): PlayerState {
  const { pair, series } = state;
  let notice = state.notice;
  if (pair && series && after.trades.length > before.trades.length) {
    notice = describeTrade(after.trades[after.trades.length - 1], series, pair, after, state.config.blind);
    if (after.ended === "wiped") notice += " The account is at zero and the session is over.";
  }
  return { ...state, session: after, notice, playing: after.ended ? false : state.playing };
}

export function reducer(state: PlayerState, action: PlayerAction): PlayerState {
  const { pair, series, session } = state;

  switch (action.type) {
    case "loaded": {
      const config = resolveConfig(state.config, action.request, action.pair, action.series);
      return begin(state, action.pair, action.series, config);
    }
    case "load-failed":
      return { ...state, loadFailed: true, pendingPair: null, playing: false };
    case "request-pair":
      if (pair && action.pairId === pair.id) return state;
      return { ...state, pendingPair: action.pairId, playing: false, loadFailed: false };
    case "setup": {
      if (!pair || !series) return state;
      return begin(state, pair, series, resolveConfig(state.config, action.request, pair, series));
    }
    case "settings": {
      if (session?.position) return state;
      return {
        ...state,
        config: {
          ...state.config,
          leverage: action.leverage ?? state.config.leverage,
          spreadPips: action.spreadPips ?? state.config.spreadPips,
        },
        error: null,
      };
    }
    case "tick":
    case "step": {
      if (!pair || !series || !session || session.ended) return state.playing ? { ...state, playing: false } : state;
      if (action.type === "tick" && !state.playing) return state;
      const settings = settingsOf({ config: state.config, pair });
      let next = session;
      const days = action.type === "step" ? action.days : 1;
      for (let i = 0; i < days && !next.ended; i++) next = advance(next, series, settings);
      return withTradeNotice({ ...state, error: null }, session, next);
    }
    case "toggle":
      if (!session || session.ended) return state;
      return { ...state, playing: !state.playing };
    case "pause":
      return state.playing ? { ...state, playing: false } : state;
    case "speed":
      return { ...state, speed: action.value };
    case "field":
      return { ...state, [action.name]: action.value, error: null };
    case "target":
      return { ...state, targetR: action.value, error: null };
    case "open": {
      if (!pair || !series || !session) return state;
      const result = openPosition(session, series, settingsOf({ config: state.config, pair }), {
        direction: action.direction,
        riskPct: Number(state.riskPct),
        stopPips: Number(state.stopPips),
        targetR: state.targetR,
      });
      if (result.error) return { ...state, error: result.error };
      const p = result.session.position!;
      return {
        ...state,
        session: result.session,
        error: null,
        notice: `${p.direction === 1 ? "Bought" : "Sold"} ${p.units.toLocaleString("en-US")} units at ${fmtRate(p.entryPrice, pair.decimals)}.`,
      };
    }
    case "close": {
      if (!pair || !series || !session?.position) return state;
      const next = closePosition(session, series, settingsOf({ config: state.config, pair }), "manual");
      return withTradeNotice(state, session, next);
    }
    case "end": {
      if (!pair || !series || !session || session.ended) return state;
      const next = endSession(session, series, settingsOf({ config: state.config, pair }), "manual");
      return withTradeNotice({ ...state, playing: false }, session, next);
    }
    case "restart":
      if (!pair || !series) return state;
      return begin(state, pair, series, state.config);
    case "overlay":
      return { ...state, [action.name]: action.value };
    default:
      return state;
  }
}
