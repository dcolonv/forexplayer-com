import { describe, expect, it } from "vitest";
import { afterLosingStreak, breakevenWinRate, convert, expectancyR, marginRequired, pipValue, positionSize, recoveryGain } from "./calc";
import { fmtDate, fmtDateShort, fmtLots, fmtMoney, fmtPct, fmtR, fmtRate, fmtSignedMoney } from "./format";

// Rates of 2026-12-04, as in docs/SPEC.md section 3b.
const perEuro = { EUR: 1, USD: 1.0801, JPY: 173.95, GBP: 0.83413 };

describe("worked examples from docs/SPEC.md", () => {
  it("position size", () => {
    const eurusd = positionSize({ balance: 10_000, riskPct: 1, stopPips: 50, pip: 0.0001, quoteToAccount: 1 });
    expect(eurusd.units).toBe(20_000);
    expect(eurusd.lots).toBe(0.2);
    expect(eurusd.riskAmount).toBe(100);

    const usdjpy = positionSize({ balance: 5000, riskPct: 2, stopPips: 40, pip: 0.01, quoteToAccount: convert(perEuro, "JPY", "USD") });
    expect(usdjpy.units).toBe(40_262);
    expect(usdjpy.unitsMicro).toBe(40_000);

    const eurgbp = positionSize({ balance: 10_000, riskPct: 1, stopPips: 100, pip: 0.0001, quoteToAccount: convert(perEuro, "GBP", "USD") });
    expect(eurgbp.units).toBe(7722);
    expect(eurgbp.unitsMicro).toBe(7000);
  });

  it("pip value", () => {
    expect(pipValue({ units: 100_000, pip: 0.0001, quoteToAccount: 1 })).toBeCloseTo(10, 9);
    expect(pipValue({ units: 100_000, pip: 0.01, quoteToAccount: convert(perEuro, "JPY", "USD") })).toBeCloseTo(6.21, 2);
    expect(pipValue({ units: 10_000, pip: 0.0001, quoteToAccount: 1 })).toBeCloseTo(1, 9);
  });

  it("margin", () => {
    const baseToAccount = convert(perEuro, "EUR", "USD");
    expect(marginRequired({ units: 100_000, baseToAccount, leverage: 30 })).toBeCloseTo(3600.33, 2);
    expect(marginRequired({ units: 100_000, baseToAccount, leverage: 50 })).toBeCloseTo(2160.2, 2);
    expect(marginRequired({ units: 100_000, baseToAccount, leverage: 1 })).toBeCloseTo(108_010, 2);
  });

  it("risk-reward", () => {
    expect(breakevenWinRate(2) * 100).toBeCloseTo(33.33, 2);
    expect(breakevenWinRate(1)).toBe(0.5);
    expect(expectancyR(0.4, 2)).toBeCloseTo(0.2, 9);
    expect(expectancyR(breakevenWinRate(3), 3)).toBeCloseTo(0, 9);
  });
});

describe("drawdown arithmetic", () => {
  it("gives the gain needed to recover a loss", () => {
    expect(recoveryGain(0.5)).toBe(1);
    expect(recoveryGain(0.1)).toBeCloseTo(0.1111, 4);
    expect(recoveryGain(0.2)).toBeCloseTo(0.25, 9);
  });

  it("compounds a losing streak", () => {
    expect(afterLosingStreak(1, 10)).toBeCloseTo(0.9044, 4);
    expect(afterLosingStreak(10, 10)).toBeCloseTo(0.3487, 4);
    expect(afterLosingStreak(2, 0)).toBe(1);
  });
});

describe("conversion", () => {
  it("crosses two euro rates", () => {
    expect(convert(perEuro, "USD", "JPY")).toBeCloseTo(161.0499, 4);
    expect(convert(perEuro, "GBP", "USD")).toBeCloseTo(1.294882, 6);
    expect(convert(perEuro, "USD", "USD")).toBe(1);
  });
});

describe("formatting", () => {
  it("prints money with a real minus sign and no negative zero", () => {
    expect(fmtMoney(1234.5)).toBe("$1,234.50");
    expect(fmtMoney(-1972.593)).toBe("−$1,972.59");
    expect(fmtMoney(-0.001)).toBe("$0.00");
    expect(fmtSignedMoney(254.446)).toBe("+$254.45");
    expect(fmtSignedMoney(0)).toBe("$0.00");
  });

  it("prints rates, percentages, R and lots", () => {
    expect(fmtRate(1.2, 4)).toBe("1.2000");
    expect(fmtRate(161.5753, 2)).toBe("161.58");
    expect(fmtPct(-14.4046)).toBe("−14.40%");
    expect(fmtPct(2.5, 1)).toBe("+2.5%");
    expect(fmtPct(0.001)).toBe("0.00%");
    expect(fmtPct(33.333, 2, false)).toBe("33.33%");
    expect(fmtR(2.5695)).toBe("+2.57R");
    expect(fmtR(-20.1196)).toBe("−20.12R");
    expect(fmtLots(6000)).toBe("0.06");
  });

  it("prints dates the same everywhere", () => {
    expect(fmtDate("2015-01-15")).toBe("15 January 2015");
    expect(fmtDateShort("2015-01-15")).toBe("15 Jan 2015");
  });
});
