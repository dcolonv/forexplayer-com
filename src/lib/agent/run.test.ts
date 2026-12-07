import { describe, expect, it } from "vitest";
import { pairById } from "@/data/pairs";
import { advance, newSession, openPosition, summarize } from "@/lib/engine";
import { getSeries } from "@/lib/rates.server";
import { indexOnOrAfter } from "@/lib/series";
import { describeApi, startSchema, stepSchema } from "./api";
import { AgentError, LIMITS, openRun, startRun, stepRun, type RunResponse, type StepRequest } from "./run";
import { decodeToken, encodeToken } from "./token";

const ORIGIN = "https://example.test";
const step = (r: RunResponse, rest: Omit<StepRequest, "token"> = {}) => stepRun({ token: r.token, ...rest }, ORIGIN);

function errorOf(fn: () => unknown): AgentError {
  try {
    fn();
  } catch (error) {
    if (error instanceof AgentError) return error;
    throw error;
  }
  throw new Error("expected an AgentError");
}

describe("starting a session", () => {
  it("starts on the requested day with the history before it", () => {
    const r = startRun({ pair: "EUR/USD", start: "2024-01-02", days: 60, history: 5 }, ORIGIN);
    expect(r.session.pair).toBe("EUR/USD");
    expect(r.session.days).toBe(60);
    expect(r.observation.day).toBe(0);
    expect(r.observation.date).toBe("2024-01-02");
    expect(r.observation.rates).toHaveLength(6);
    expect(r.observation.rates.map((p) => p.day)).toEqual([-5, -4, -3, -2, -1, 0]);
    expect(r.observation.account).toEqual({ balance: 10_000, equity: 10_000, openResult: 0, marginUsed: 0 });
    expect(r.observation.price.ask).toBeGreaterThan(r.observation.price.bid);
    expect(r.done).toBe(false);
    expect(r.runUrl).toBeNull();
  });

  it("moves a weekend start to the next published day", () => {
    const r = startRun({ pair: "EURUSD", start: "2024-01-06", days: 20, history: 0 }, ORIGIN);
    expect(r.observation.date).toBe("2024-01-08");
  });

  it("loads a scenario's pair, start and length", () => {
    const r = startRun({ scenario: "swiss-franc-2015" }, ORIGIN);
    expect(r.session.pair).toBe("EUR/CHF");
    expect(r.session.scenario).toBe("swiss-franc-2015");
    expect(r.observation.date).toBe("2014-12-01");
    expect(r.session.days).toBe(125);
  });

  it("repeats a random start for the same seed", () => {
    const a = startRun({ blind: true, seed: 42, days: 60 }, ORIGIN);
    const b = startRun({ blind: true, seed: 42, days: 60 }, ORIGIN);
    expect(decodeToken(a.token).setup).toEqual(decodeToken(b.token).setup);
  });

  it("refuses unknown pairs and scenarios, and a start too close to the end", () => {
    expect(errorOf(() => startRun({ pair: "EUR/XYZ" }, ORIGIN)).code).toBe("unknown_pair");
    expect(errorOf(() => startRun({ scenario: "nope" }, ORIGIN)).code).toBe("unknown_scenario");
    expect(errorOf(() => startRun({ scenario: "swiss-franc-2015", pair: "EUR/USD" }, ORIGIN)).code).toBe("bad_request");
    expect(errorOf(() => startRun({ pair: "EUR/USD", start: "2099-01-01" }, ORIGIN)).code).toBe("start_out_of_range");
  });
});

describe("blind mode", () => {
  const r = startRun({ blind: true, seed: 7, days: 60, history: 10 }, ORIGIN);

  it("hides the pair, the dates and the price level", () => {
    expect(r.session.pair).toBeNull();
    expect(r.session.startDate).toBeNull();
    expect(r.session.pip).toBeNull();
    expect(r.observation.date).toBeNull();
    expect(r.observation.price.mid).toBe(100);
    expect(r.observation.rates.every((p) => p.date === undefined)).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it("asks for the stop as a percentage", () => {
    const e = errorOf(() => step(r, { action: { type: "buy", riskPct: 1, stopPips: 50 } }));
    expect(e.code).toBe("bad_request");
    const opened = step(r, { action: { type: "buy", riskPct: 1, stopPct: 1 }, days: 0 });
    expect(opened.observation.position?.side).toBe("long");
    // A 1% stop on an index that starts at 100 sits about 1 below the entry.
    expect(opened.observation.position?.stopPrice).toBeCloseTo(99, 0);
  });

  it("reveals the pair and dates in the report once the session ends", () => {
    const ended = step(r, { action: { type: "end" } });
    expect(ended.done).toBe(true);
    expect(ended.report?.blind).toBe(true);
    expect(ended.report?.pair).toMatch(/^[A-Z]{3}\/[A-Z]{3}$/);
    expect(ended.report?.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ended.runUrl).toBe(`${ORIGIN}/agents/run?t=${ended.token}`);
  });
});

describe("stepping", () => {
  it("reproduces the Swiss franc example from docs/SPEC.md", () => {
    const r = startRun({ pair: "EUR/CHF", start: "2015-01-14", days: 30, history: 0 }, ORIGIN);
    const next = step(r, { action: { type: "buy", riskPct: 1, stopPips: 100 } });
    expect(next.events[0]).toMatchObject({ type: "opened", side: "long", units: 10_000 });
    const closed = next.events.find((e) => e.type === "closed");
    expect(closed).toMatchObject({ type: "closed", day: 1, closedBy: "stop", result: -1972.59, r: -20.12 });
    expect(next.observation.position).toBeNull();
  });

  it("gives the same result as driving the engine directly", () => {
    const pair = pairById("USDJPY")!;
    const series = getSeries(pair.id);
    const settings = { leverage: 30, spreadPips: pair.spread, pip: pair.pip };
    const start = indexOnOrAfter(series, "2024-06-03");

    let direct = newSession(series, start, 60);
    direct = openPosition(direct, series, settings, { direction: -1, riskPct: 2, stopPips: 150, targetR: 2 }).session;
    for (let k = 0; k < 60 && !direct.ended; k++) direct = advance(direct, series, settings);

    const r = startRun({ pair: "USD/JPY", start: "2024-06-03", days: 60, history: 0 }, ORIGIN);
    let api = step(r, { action: { type: "sell", riskPct: 2, stopPips: 150, targetR: 2 }, days: 60 });
    if (!api.done) api = step(api, { days: 60 });

    const expected = summarize(direct, series);
    expect(api.report?.finalEquity).toBeCloseTo(expected.finalEquity, 2);
    expect(api.report?.trades).toBe(expected.trades);
    expect(api.report?.tradeList[0].closedBy).toBe(direct.trades[0].reason);
  });

  it("replays a token to the same state it described", () => {
    let r = startRun({ pair: "GBP/USD", start: "2016-05-23", days: 60, history: 0 }, ORIGIN);
    r = step(r, { action: { type: "buy", riskPct: 1, stopPips: 80, targetR: 1.5 }, days: 3 });
    r = step(r, { days: 2 });
    if (r.observation.position) r = step(r, { action: { type: "close" } });
    r = step(r, { action: { type: "sell", riskPct: 0.5, stopPct: 0.8 }, days: 4 });
    const { session } = openRun(r.token);
    expect(session.index - session.startIndex).toBe(r.observation.day);
    expect(Math.round(session.balance * 100) / 100).toBe(r.observation.account.balance);
  });

  it("returns only the rates revealed since the last call", () => {
    const r = startRun({ pair: "EUR/USD", start: "2024-01-02", days: 60, history: 3 }, ORIGIN);
    const next = step(r, { days: 5 });
    expect(next.observation.rates.map((p) => p.day)).toEqual([1, 2, 3, 4, 5]);
    expect(step(next, { days: 0 }).observation.rates).toEqual([]);
  });

  it("refuses orders the engine refuses, and leaves the token as it was", () => {
    const r = startRun({ pair: "EUR/USD", start: "2024-01-02", days: 60, history: 0 }, ORIGIN);
    expect(errorOf(() => step(r, { action: { type: "close" } })).code).toBe("no_position");
    expect(errorOf(() => step(r, { action: { type: "buy", riskPct: 0.1, stopPips: 5000 } })).code).toBe("order_too-small");
    const open = step(r, { action: { type: "buy", riskPct: 1, stopPips: 50 }, days: 0 });
    expect(errorOf(() => step(open, { action: { type: "sell", riskPct: 1, stopPips: 50 } })).code).toBe("order_position");
    expect(errorOf(() => step(r, { action: { type: "buy", riskPct: 1 } })).code).toBe("bad_request");
  });

  it("ends at the session length and answers a finished session with its report", () => {
    const r = startRun({ pair: "EUR/USD", start: "2024-01-02", days: 20, history: 0 }, ORIGIN);
    const open = step(r, { action: { type: "buy", riskPct: 1, stopPips: 300 }, days: 0 });
    const end = step(open, { days: 100 });
    expect(end.done).toBe(true);
    expect(end.observation.day).toBe(20);
    expect(end.events.at(-1)).toEqual({ type: "ended", day: 20, reason: "length" });
    expect(end.report?.days).toBe(20);
    expect(step(end).report).toEqual(end.report);
    expect(errorOf(() => step(end, { action: { type: "buy", riskPct: 1, stopPips: 50 } })).code).toBe("session_ended");
  });
});

describe("tokens", () => {
  it("round-trip the setup and the actions", () => {
    const state = {
      setup: { pair: 3, start: 6000, days: 250, leverage: 30, spread: 15, blind: true, history: 180, scenario: 2 },
      day: 17,
      actions: [
        { day: 2, code: 1 as const, risk: 100, stop: 5050, target: 200 },
        { day: 9, code: 3 as const, risk: 0, stop: 0, target: 0 },
      ],
    };
    expect(decodeToken(encodeToken(state))).toEqual(state);
  });

  it("reject a token with one character changed", () => {
    const r = startRun({ pair: "EUR/USD", start: "2024-01-02", days: 20, history: 0 }, ORIGIN);
    const i = 30;
    const flipped = r.token.slice(0, i) + (r.token[i] === "A" ? "B" : "A") + r.token.slice(i + 1);
    expect(errorOf(() => stepRun({ token: flipped }, ORIGIN)).code).toBe("invalid_token");
    expect(errorOf(() => stepRun({ token: "hello" }, ORIGIN)).code).toBe("invalid_token");
  });

  it("stay short: a new session and the growth per trade", () => {
    let r = startRun({ pair: "EUR/USD", start: "2020-01-02", days: 250, history: 0 }, ORIGIN);
    const fresh = r.token.length;
    expect(fresh).toBeLessThan(100);
    for (let k = 0; k < 20 && !r.done; k++) {
      r = step(r, { action: { type: "buy", riskPct: 1, stopPips: 400 }, days: 1 });
      if (r.observation.position) r = step(r, { action: { type: "close" }, days: 1 });
    }
    expect(r.token.length).toBeLessThan(fresh + 20 * 40);
  });
});

describe("request schemas", () => {
  it("accept the documented shapes and reject unknown fields", () => {
    expect(startSchema.safeParse({ pair: "EUR/USD", start: "2024-01-02", days: 60, leverage: 30 }).success).toBe(true);
    expect(startSchema.safeParse({ leverage: 25 }).success).toBe(false);
    expect(startSchema.safeParse({ days: LIMITS.maxDays + 1 }).success).toBe(false);
    expect(startSchema.safeParse({ colour: "blue" }).success).toBe(false);
    expect(stepSchema.safeParse({ token: "x", action: { type: "buy", riskPct: 1, stopPips: 50, targetR: null } }).success).toBe(true);
    expect(stepSchema.safeParse({ token: "x", action: { type: "short" } }).success).toBe(false);
  });

  it("describe every pair and scenario", () => {
    const api = describeApi();
    expect(api.pairs).toHaveLength(14);
    expect(api.scenarios.length).toBeGreaterThan(0);
  });
});
