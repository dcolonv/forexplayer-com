import { describe, expect, it } from "vitest";
import {
  advance,
  checkOrder,
  closePosition,
  endSession,
  equityOf,
  maxDrawdownPct,
  newSession,
  openPosition,
  requiredMargin,
  sizeUnits,
  suggestStopPips,
  summarize,
  type Order,
  type Session,
  type Settings,
} from "./engine";
import { getSeries } from "./rates.server";
import { dateAt, indexOnOrAfter, type Series } from "./series";

function start(pair: string, iso: string, length: number | null = 250) {
  const series = getSeries(pair);
  const index = indexOnOrAfter(series, iso);
  expect(dateAt(series, index)).toBe(iso);
  return { series, session: newSession(series, index, length) };
}

function open(session: Session, series: Series, settings: Settings, order: Order): Session {
  const result = openPosition(session, series, settings, order);
  expect(result.error).toBeNull();
  return result.session;
}

/** A hand-made series for rule tests that should not depend on the real data. */
function synthetic(rates: number[], q2u: number[] | null = null): Series {
  return { pair: "TEST", offsets: rates.map((_, i) => i), rates, q2u };
}

describe("worked examples from docs/SPEC.md", () => {
  it("1. sizes EUR/USD by risk and stop distance", () => {
    const { series, session } = start("EURUSD", "2020-03-02");
    expect(series.rates[session.index]).toBe(1.1122);
    const settings: Settings = { leverage: 30, spreadPips: 1, pip: 0.0001 };
    const check = checkOrder(session, series, settings, { direction: 1, riskPct: 1, stopPips: 150, targetR: 2 });
    expect(check.ok).toBe(true);
    if (!check.ok) return;
    expect(check.rawUnits).toBeCloseTo(6666.67, 2);
    expect(check.units).toBe(6000);
    expect(check.margin).toBeCloseTo(222.44, 2);
  });

  it("2. EUR/CHF: a stop that could not protect", () => {
    const { series, session } = start("EURCHF", "2015-01-14");
    const settings: Settings = { leverage: 30, spreadPips: 2, pip: 0.0001 };
    const opened = open(session, series, settings, { direction: 1, riskPct: 1, stopPips: 100, targetR: 2 });
    const position = opened.position!;
    expect(position.units).toBe(10_000);
    expect(position.entryPrice).toBeCloseTo(1.2011, 6);
    expect(position.stop).toBeCloseTo(1.191, 6);
    expect(position.riskUsd).toBeCloseTo(98.04, 2);

    const next = advance(opened, series, settings);
    expect(dateAt(series, next.index)).toBe("2015-01-15");
    expect(next.position).toBeNull();
    const trade = next.trades[0];
    expect(trade.reason).toBe("stop");
    expect(trade.exitPrice).toBeCloseTo(1.0279, 6);
    expect(trade.pnl).toBeCloseTo(-1972.59, 2);
    expect(trade.r).toBeCloseTo(-20.12, 2);
    expect(next.balance).toBeCloseTo(10_000 - 1972.59, 2);
  });

  it("3. USD/JPY: a target reached", () => {
    const { series, session } = start("USDJPY", "2024-07-11");
    const settings: Settings = { leverage: 30, spreadPips: 1, pip: 0.01 };
    let s = open(session, series, settings, { direction: -1, riskPct: 1, stopPips: 200, targetR: 2 });
    const position = s.position!;
    expect(position.units).toBe(8000);
    expect(position.entryPrice).toBeCloseTo(161.5703, 4);
    expect(position.stop).toBeCloseTo(163.5753, 4);
    expect(position.target).toBeCloseTo(157.5753, 4);

    let days = 0;
    while (s.position) {
      s = advance(s, series, settings);
      days++;
    }
    expect(days).toBe(4);
    expect(dateAt(series, s.index)).toBe("2024-07-17");
    const trade = s.trades[0];
    expect(trade.reason).toBe("target");
    expect(trade.exitPrice).toBeCloseTo(156.59, 4);
    expect(trade.pnl).toBeCloseTo(254.45, 2);
    expect(trade.r).toBeCloseTo(2.57, 2);
  });

  it("4. GBP/USD: an exact multiple is not rounded down a lot", () => {
    const { series, session } = start("GBPUSD", "2016-06-23");
    const settings: Settings = { leverage: 30, spreadPips: 1, pip: 0.0001 };
    const opened = open(session, series, settings, { direction: 1, riskPct: 2, stopPips: 100, targetR: null });
    expect(opened.position!.units).toBe(20_000);
    expect(opened.position!.entryPrice).toBeCloseTo(1.486962, 6);
    const next = advance(opened, series, settings);
    expect(next.trades[0].exitPrice).toBeCloseTo(1.370352, 6);
    expect(next.trades[0].pnl).toBeCloseTo(-2332.2, 2);
    expect(next.trades[0].r).toBeCloseTo(-11.66, 2);
    expect(next.balance).toBeCloseTo(7667.8, 2);
  });
});

describe("sizing and margin", () => {
  it("rounds down to whole micro lots and tolerates floating-point error", () => {
    expect(sizeUnits(100, 150, 0.0001, 1).units).toBe(6000);
    expect(sizeUnits(200, 100, 0.0001, 1).units).toBe(20_000);
    expect(sizeUnits(100, 50, 0.0001, 1).units).toBe(20_000);
    expect(sizeUnits(5, 100, 0.0001, 1).units).toBe(0);
    expect(sizeUnits(0, 100, 0.0001, 1).units).toBe(0);
    expect(sizeUnits(100, 0, 0.0001, 1).units).toBe(0);
  });

  it("computes margin from notional and leverage", () => {
    expect(requiredMargin(100_000, 1.0801, 1, 30)).toBeCloseTo(3600.33, 2);
    expect(requiredMargin(100_000, 1.0801, 1, 1)).toBeCloseTo(108_010, 2);
  });
});

describe("order validation", () => {
  const series = synthetic([1, 1.001, 1.002, 1.003, 1.004]);
  const settings: Settings = { leverage: 30, spreadPips: 1, pip: 0.0001 };
  const base: Order = { direction: 1, riskPct: 1, stopPips: 50, targetR: 2 };
  const session = () => newSession(series, 0, 4);

  it("rejects risk and stop values outside their ranges", () => {
    expect(checkOrder(session(), series, settings, { ...base, riskPct: 0 })).toMatchObject({ ok: false, code: "risk" });
    expect(checkOrder(session(), series, settings, { ...base, riskPct: 101 })).toMatchObject({ ok: false, code: "risk" });
    expect(checkOrder(session(), series, settings, { ...base, riskPct: Number.NaN })).toMatchObject({ ok: false, code: "risk" });
    expect(checkOrder(session(), series, settings, { ...base, stopPips: 0 })).toMatchObject({ ok: false, code: "stop" });
    expect(checkOrder(session(), series, settings, { ...base, stopPips: 20_000 })).toMatchObject({ ok: false, code: "stop" });
  });

  it("rejects a position smaller than one micro lot", () => {
    expect(checkOrder(session(), series, settings, { ...base, riskPct: 0.1, stopPips: 5000 })).toMatchObject({
      ok: false,
      code: "too-small",
    });
  });

  it("rejects a position the account cannot margin", () => {
    const result = checkOrder(session(), series, { ...settings, leverage: 1 }, { ...base, riskPct: 5, stopPips: 10 });
    expect(result).toMatchObject({ ok: false, code: "margin" });
    if (!result.ok) expect(result.message).toContain("of margin");
  });

  it("allows risking the whole account at 1:1 when margin fits", () => {
    const result = checkOrder(session(), series, { ...settings, leverage: 100 }, { ...base, riskPct: 100, stopPips: 1000 });
    expect(result.ok).toBe(true);
  });

  it("allows only one position and nothing on the last day or after the end", () => {
    const opened = openPosition(session(), series, settings, base).session;
    expect(checkOrder(opened, series, settings, base)).toMatchObject({ ok: false, code: "position" });

    let s = session();
    for (let i = 0; i < 3; i++) s = advance(s, series, settings);
    expect(s.index).toBe(3);
    s = advance(s, series, settings);
    expect(s.ended).toBe("data");
    expect(checkOrder(s, series, settings, base)).toMatchObject({ ok: false, code: "ended" });

    const shortSession = newSession(synthetic([1, 1.001, 1.002, 1.003, 1.004, 1.005]), 2, 0);
    expect(checkOrder(shortSession, series, settings, base)).toMatchObject({ ok: false, code: "last-day" });
  });
});

describe("daily rules", () => {
  const settings: Settings = { leverage: 30, spreadPips: 0, pip: 0.0001 };

  it("closes at the day's rate, not at the level", () => {
    const series = synthetic([1.1, 1.1005, 1.0935, 1.09]);
    let s = openPosition(newSession(series, 0, null), series, settings, { direction: 1, riskPct: 1, stopPips: 50, targetR: 2 }).session;
    s = advance(s, series, settings);
    expect(s.position).not.toBeNull();
    s = advance(s, series, settings);
    expect(s.trades[0].reason).toBe("stop");
    expect(s.trades[0].exitPrice).toBe(1.0935);
    expect(s.trades[0].r).toBeCloseTo(-1.3, 6);
  });

  it("treats a rate exactly on the stop or target as reached", () => {
    const stopSeries = synthetic([1.1, 1.095]);
    let s = openPosition(newSession(stopSeries, 0, null), stopSeries, settings, { direction: 1, riskPct: 1, stopPips: 50, targetR: null }).session;
    s = advance(s, stopSeries, settings);
    expect(s.trades[0].reason).toBe("stop");

    const targetSeries = synthetic([1.1, 1.09, 1.08]);
    let t = openPosition(newSession(targetSeries, 0, null), targetSeries, settings, { direction: -1, riskPct: 1, stopPips: 100, targetR: 1 }).session;
    t = advance(t, targetSeries, settings);
    expect(t.trades[0].reason).toBe("target");
    expect(t.trades[0].r).toBeCloseTo(1, 6);
  });

  it("charges the spread on the way in and on the way out", () => {
    const series = synthetic([1.1, 1.1, 1.1]);
    const withSpread: Settings = { leverage: 30, spreadPips: 2, pip: 0.0001 };
    let s = openPosition(newSession(series, 0, null), series, withSpread, { direction: 1, riskPct: 1, stopPips: 100, targetR: null }).session;
    expect(s.position!.units).toBe(10_000);
    expect(equityOf(s, series, withSpread)).toBeCloseTo(10_000 - 2, 6);
    expect(s.equity[s.equity.length - 1]).toBeCloseTo(9998, 6);
    s = closePosition(s, series, withSpread, "manual");
    expect(s.balance).toBeCloseTo(9998, 6);
    expect(s.trades[0].reason).toBe("manual");
  });

  it("closes out when equity falls to half the margin, before looking at the stop", () => {
    // 100% risk with a 1,000-pip stop at 100:1 → 100,000 units, margin $1,100.
    const series = synthetic([1.1, 1.005]);
    const lev: Settings = { leverage: 100, spreadPips: 0, pip: 0.0001 };
    let s = openPosition(newSession(series, 0, null), series, lev, { direction: 1, riskPct: 100, stopPips: 1000, targetR: null }).session;
    expect(s.position!.units).toBe(100_000);
    expect(s.position!.margin).toBeCloseTo(1100, 6);
    s = advance(s, series, lev);
    expect(s.trades[0].reason).toBe("closeout");
    expect(s.balance).toBeCloseTo(500, 6);
    expect(s.ended).toBe("data");
  });

  it("floors the balance at zero, records the shortfall and ends the session", () => {
    const series = synthetic([1.2, 1.0, 1.0]);
    const lev: Settings = { leverage: 100, spreadPips: 0, pip: 0.0001 };
    let s = openPosition(newSession(series, 0, null), series, lev, { direction: 1, riskPct: 50, stopPips: 500, targetR: null }).session;
    expect(s.position!.units).toBe(100_000);
    s = advance(s, series, lev);
    expect(s.balance).toBe(0);
    expect(s.shortfall).toBeCloseTo(10_000, 6);
    expect(s.ended).toBe("wiped");
    expect(advance(s, series, lev)).toBe(s);
  });

  it("converts profit in a non-dollar quote currency at the day's rate", () => {
    const series = synthetic([150, 148], [0.0066, 0.007]);
    const yen: Settings = { leverage: 30, spreadPips: 0, pip: 0.01 };
    let s = openPosition(newSession(series, 0, null), series, yen, { direction: -1, riskPct: 1, stopPips: 100, targetR: null }).session;
    // 100 / (100 × 0.01 × 0.0066) = 15,151.5 → 15,000 units
    expect(s.position!.units).toBe(15_000);
    s = endSession(advance(s, series, yen), series, yen, "manual");
    expect(s.trades[0].pnl).toBeCloseTo(15_000 * 2 * 0.007, 6);
  });

  it("closes an open position when the session ends", () => {
    const series = synthetic([1.1, 1.101, 1.102, 1.103]);
    let s = openPosition(newSession(series, 0, 2), series, settings, { direction: 1, riskPct: 1, stopPips: 100, targetR: null }).session;
    s = advance(s, series, settings);
    s = advance(s, series, settings);
    expect(s.ended).toBe("length");
    expect(s.position).toBeNull();
    expect(s.trades[0].reason).toBe("end");
    expect(s.exposureDays).toBe(2);
  });
});

describe("stop suggestion", () => {
  it("is twice the 20-day average daily change, to the nearest 5 pips, at least 10", () => {
    const flat = synthetic(Array.from({ length: 30 }, () => 1.1));
    expect(suggestStopPips(flat, 25, 0.0001)).toBe(10);
    const steady = synthetic(Array.from({ length: 30 }, (_, i) => 1.1 + i * 0.0042));
    expect(suggestStopPips(steady, 25, 0.0001)).toBe(85);
    expect(suggestStopPips(synthetic([1.1]), 0, 0.0001)).toBe(50);
  });
});

describe("summary", () => {
  it("reports nothing as null for a session without trades", () => {
    const series = synthetic([1, 1.01, 1.02]);
    const settings: Settings = { leverage: 30, spreadPips: 0, pip: 0.0001 };
    let s = newSession(series, 0, null);
    s = advance(advance(s, series, settings), series, settings);
    const summary = summarize(s, series);
    expect(summary).toMatchObject({ trades: 0, winRate: null, expectancyR: null, profitFactor: null, returnPct: 0, days: 2 });
    expect(summary.pairChangePct).toBeCloseTo(2, 6);
  });

  it("computes win rate, expectancy, profit factor and streaks", () => {
    const series = synthetic([1.1, 1.11, 1.11, 1.1, 1.1, 1.09, 1.09]);
    const settings: Settings = { leverage: 30, spreadPips: 0, pip: 0.0001 };
    const order: Order = { direction: 1, riskPct: 1, stopPips: 100, targetR: 1 };
    let s = newSession(series, 0, null);
    s = advance(openPosition(s, series, settings, order).session, series, settings); // +1R
    s = advance(s, series, settings);
    s = advance(openPosition(s, series, settings, order).session, series, settings); // −1R
    s = advance(s, series, settings);
    s = advance(openPosition(s, series, settings, order).session, series, settings); // −1R
    s = endSession(advance(s, series, settings), series, settings, "manual");
    const summary = summarize(s, series);
    expect(summary.trades).toBe(3);
    expect(summary.wins).toBe(1);
    expect(summary.winRate).toBeCloseTo(33.33, 2);
    expect(summary.avgWinR).toBeCloseTo(1, 6);
    expect(summary.avgLossR).toBeCloseTo(-1, 6);
    expect(summary.expectancyR).toBeCloseTo(-1 / 3, 6);
    expect(summary.longestLosingStreak).toBe(2);
    expect(summary.profitFactor).toBeGreaterThan(0.4);
    expect(summary.profitFactor).toBeLessThan(0.6);
    expect(summary.exposurePct).toBeCloseTo(50, 6);
  });

  it("measures the largest drawdown from a peak", () => {
    expect(maxDrawdownPct([100, 120, 90, 130, 117])).toBeCloseTo(25, 6);
    expect(maxDrawdownPct([100, 101, 102])).toBe(0);
    expect(maxDrawdownPct([100, 0])).toBe(100);
  });
});
