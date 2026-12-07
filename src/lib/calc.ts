// The four calculators as pure functions. docs/SPEC.md section 3b has the worked examples.

import { MICRO_LOT, STANDARD_LOT } from "./engine";

export const ACCOUNT_CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD", "NZD"] as const;
export type AccountCurrency = (typeof ACCOUNT_CURRENCIES)[number];

/** Units of each currency per one euro, as in the ECB's reference rates. */
export type PerEuro = Record<string, number>;

/** How many units of `to` one unit of `from` is worth. */
export function convert(perEuro: PerEuro, from: string, to: string): number {
  return perEuro[to] / perEuro[from];
}

export type PositionSizeInput = {
  balance: number;
  riskPct: number;
  stopPips: number;
  pip: number;
  /** Value of one unit of the quote currency in the account currency. */
  quoteToAccount: number;
};

export type PositionSizeResult = {
  riskAmount: number;
  /** Whole units, rounded down. */
  units: number;
  /** Rounded down to whole micro lots (1,000 units), the smallest size most accounts trade. */
  unitsMicro: number;
  lots: number;
  /** Value of one pip, in the account currency, for `units`. */
  pipValue: number;
};

export function positionSize(input: PositionSizeInput): PositionSizeResult {
  const riskAmount = (input.balance * input.riskPct) / 100;
  const perUnit = input.stopPips * input.pip * input.quoteToAccount;
  const raw = riskAmount / perUnit;
  const units = Math.floor(raw + 1e-9);
  const unitsMicro = Math.floor(raw / MICRO_LOT + 1e-9) * MICRO_LOT;
  return {
    riskAmount,
    units,
    unitsMicro,
    lots: unitsMicro / STANDARD_LOT,
    pipValue: pipValue({ units, pip: input.pip, quoteToAccount: input.quoteToAccount }),
  };
}

export function pipValue(input: { units: number; pip: number; quoteToAccount: number }): number {
  return input.units * input.pip * input.quoteToAccount;
}

export function marginRequired(input: { units: number; baseToAccount: number; leverage: number }): number {
  return (input.units * input.baseToAccount) / input.leverage;
}

/** The share of trades that must win for a strategy with this reward-to-risk ratio to break even. */
export function breakevenWinRate(rewardToRisk: number): number {
  return 1 / (1 + rewardToRisk);
}

/** Average result per trade in units of risk (R), for a win rate between 0 and 1. */
export function expectancyR(winRate: number, rewardToRisk: number): number {
  return winRate * rewardToRisk - (1 - winRate);
}

/** The gain needed to get back to the starting point after a loss, both as fractions (0.5 → 1). */
export function recoveryGain(loss: number): number {
  return loss / (1 - loss);
}

/** What is left of 1 after `n` losses in a row of `riskPct` percent each. */
export function afterLosingStreak(riskPct: number, n: number): number {
  return (1 - riskPct / 100) ** n;
}

export function isPositive(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}
