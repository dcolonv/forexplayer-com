import { describe, expect, it } from "vitest";
import { pairs } from "@/data/pairs";
import { buildPair, dayOffset, parseEcbCsv, roundTo } from "../../scripts/build-data.mjs";
import { dataset, getSeries, seriesWindow } from "./rates.server";
import {
  clampStart,
  dateAt,
  indexOnOrAfter,
  indexOnOrBefore,
  isIsoDate,
  isoToOffset,
  movingAverage,
  offsetToIso,
  q2uAt,
  startBounds,
  WINDOW,
} from "./series";
import { changeBetween, largestDailyMoves, pointOn, rangeStats, yearlyTable } from "./stats";

const csv = [
  "Date,USD,JPY,GBP,CHF,MXN,",
  "1999-01-05,1.1790,130.96,0.7122,1.6123,N/A,",
  "1999-01-04,1.1789,133.73,0.7111,1.6168,N/A,",
  "2008-01-02,1.4688,161.23,0.74060,1.6474,16.0500,",
].join("\n");

describe("building pair series from the ECB file", () => {
  const rows = parseEcbCsv(csv);

  it("parses rows oldest first and drops missing values", () => {
    expect(rows.map((r: { date: string }) => r.date)).toEqual(["1999-01-04", "1999-01-05", "2008-01-02"]);
    expect(rows[0].rates.MXN).toBeUndefined();
    expect(rows[2].rates.MXN).toBe(16.05);
  });

  it("keeps the ECB's own figure for pairs with the euro as base", () => {
    const series = buildPair(rows, { id: "EURUSD", base: "EUR", quote: "USD" });
    expect(series.r).toEqual([1.1789, 1.179, 1.4688]);
    expect(series.q).toBeUndefined();
    expect(series.d).toEqual([0, 1, dayOffset("2008-01-02")]);
  });

  it("calculates other pairs as quote-per-euro over base-per-euro", () => {
    const usdjpy = buildPair(rows, { id: "USDJPY", base: "USD", quote: "JPY" });
    expect(usdjpy.r[0]).toBe(roundTo(133.73 / 1.1789, 4));
    expect(usdjpy.q[0]).toBe(roundTo(1.1789 / 133.73, 8));
    const gbpusd = buildPair(rows, { id: "GBPUSD", base: "GBP", quote: "USD" });
    expect(gbpusd.r[0]).toBe(roundTo(1.1789 / 0.7111, 6));
    const eurchf = buildPair(rows, { id: "EURCHF", base: "EUR", quote: "CHF" });
    expect(eurchf.q[0]).toBe(roundTo(1.1789 / 1.6168, 8));
  });

  it("starts a pair on the first day both currencies have a rate", () => {
    const usdmxn = buildPair(rows, { id: "USDMXN", base: "USD", quote: "MXN" });
    expect(usdmxn.d).toEqual([dayOffset("2008-01-02")]);
  });
});

describe("the generated dataset", () => {
  it("has a series for every pair, in date order, with positive rates", () => {
    for (const pair of pairs) {
      const series = getSeries(pair.id);
      expect(series.rates.length).toBe(series.offsets.length);
      expect(series.rates.length).toBeGreaterThan(4000);
      for (let i = 1; i < series.offsets.length; i++) expect(series.offsets[i]).toBeGreaterThan(series.offsets[i - 1]);
      expect(series.rates.every((r) => Number.isFinite(r) && r > 0)).toBe(true);
      if (pair.quote === "USD") expect(series.q2u).toBeNull();
      else expect(series.q2u!.length).toBe(series.rates.length);
    }
  });

  it("carries the rates the spec's examples rely on", () => {
    const at = (pair: string, iso: string) => {
      const series = getSeries(pair);
      return series.rates[indexOnOrAfter(series, iso)];
    };
    expect(at("EURUSD", "2020-03-02")).toBe(1.1122);
    expect(at("EURCHF", "2015-01-14")).toBe(1.201);
    expect(at("EURCHF", "2015-01-15")).toBe(1.028);
    expect(at("USDJPY", "2024-07-11")).toBe(161.5753);
    expect(at("GBPUSD", "2016-06-23")).toBe(1.486912);
    const eurchf = getSeries("EURCHF");
    expect(q2uAt(eurchf, indexOnOrAfter(eurchf, "2015-01-14"))).toBe(0.98043297);
    expect(q2uAt(getSeries("EURUSD"), 0)).toBe(1);
  });

  it("spans the dates recorded in latest.json", () => {
    const eurusd = getSeries("EURUSD");
    expect(dateAt(eurusd, 0)).toBe(dataset.firstDate);
    expect(dateAt(eurusd, eurusd.rates.length - 1)).toBe(dataset.lastDate);
    expect(eurusd.rates.length).toBe(dataset.days);
    expect(dataset.perEuro.USD).toBe(eurusd.rates[eurusd.rates.length - 1]);
  });

  it("slices a chart window ending at an index", () => {
    const eurusd = getSeries("EURUSD");
    const index = indexOnOrAfter(eurusd, "2015-01-02");
    const win = seriesWindow(eurusd, index);
    expect(win.rates.length).toBe(WINDOW + 1);
    expect(win.from).toBe(index - WINDOW);
    expect(win.rates[win.rates.length - 1]).toBe(eurusd.rates[index]);
    expect(win.q2u).toBeNull();
    expect(seriesWindow(eurusd, 3).from).toBe(0);
  });
});

describe("dates", () => {
  const eurusd = getSeries("EURUSD");

  it("converts between ISO dates and day offsets", () => {
    expect(isoToOffset("1999-01-04")).toBe(0);
    expect(offsetToIso(0)).toBe("1999-01-04");
    expect(offsetToIso(isoToOffset("2024-02-29"))).toBe("2024-02-29");
  });

  it("validates ISO dates", () => {
    expect(isIsoDate("2015-01-15")).toBe(true);
    expect(isIsoDate("2015-02-30")).toBe(false);
    expect(isIsoDate("15/01/2015")).toBe(false);
    expect(isIsoDate("")).toBe(false);
  });

  it("snaps a weekend forward and backward to published days", () => {
    // 17 January 2015 was a Saturday.
    expect(dateAt(eurusd, indexOnOrAfter(eurusd, "2015-01-17"))).toBe("2015-01-19");
    expect(dateAt(eurusd, indexOnOrBefore(eurusd, "2015-01-17"))).toBe("2015-01-16");
    expect(indexOnOrAfter(eurusd, "1990-01-01")).toBe(0);
    expect(indexOnOrAfter(eurusd, "2100-01-01")).toBe(-1);
    expect(indexOnOrBefore(eurusd, "1990-01-01")).toBe(-1);
    expect(indexOnOrBefore(eurusd, "2100-01-01")).toBe(eurusd.rates.length - 1);
  });

  it("keeps a session start inside the playable range", () => {
    const { min, max } = startBounds(eurusd);
    expect(min).toBe(WINDOW);
    expect(max).toBe(eurusd.rates.length - 21);
    expect(clampStart(eurusd, -5)).toBe(min);
    expect(clampStart(eurusd, 1e9)).toBe(max);
    expect(clampStart(eurusd, Number.NaN)).toBe(min);
  });

  it("computes a moving average only once enough days exist", () => {
    expect(movingAverage([1, 2, 3, 4, 5], 3, 0, 4)).toEqual([null, null, 2, 3, 4]);
  });
});

describe("statistics", () => {
  const eurusd = getSeries("EURUSD");

  it("finds the range since 1999", () => {
    const range = rangeStats(eurusd);
    expect(range.high).toMatchObject({ date: "2008-07-15", rate: 1.599 });
    expect(range.low).toMatchObject({ date: "2000-10-26", rate: 0.8252 });
    expect(range.first.date).toBe("1999-01-04");
  });

  it("ranks the largest daily moves by size", () => {
    const moves = largestDailyMoves(getSeries("EURCHF"), 3);
    expect(moves[0].date).toBe("2015-01-15");
    expect(moves[0].previousDate).toBe("2015-01-14");
    expect(moves[0].pct).toBeCloseTo(-14.4, 1);
    expect(Math.abs(moves[0].pct)).toBeGreaterThanOrEqual(Math.abs(moves[1].pct));
  });

  it("builds one row per calendar year", () => {
    const rows = yearlyTable(eurusd, 0.0001);
    expect(rows[0].year).toBe(1999);
    expect(rows[rows.length - 1].year).toBe(2026);
    expect(rows.length).toBe(28);
    const y2008 = rows.find((r) => r.year === 2008)!;
    expect(y2008.high).toBe(1.599);
    expect(y2008.complete).toBe(true);
    expect(y2008.avgDailyPips).toBeGreaterThan(50);
  });

  it("measures the change between two dates", () => {
    const eurchf = getSeries("EURCHF");
    const change = changeBetween(eurchf, "2015-01-14", "2015-01-15")!;
    expect(change.from.rate).toBe(1.201);
    expect(change.to.rate).toBe(1.028);
    expect(change.pct).toBeCloseTo(-14.4, 1);
    expect(changeBetween(eurchf, "2101-01-01", "2102-01-01")).toBeNull();
    expect(pointOn(eurchf, "2015-01-17")!.date).toBe("2015-01-19");
  });
});
