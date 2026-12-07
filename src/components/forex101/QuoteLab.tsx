"use client";

import { useState } from "react";
import { fmtMoney, fmtNumber, fmtRate } from "@/lib/format";

export type LabPair = {
  id: string;
  label: string;
  base: string;
  quote: string;
  baseName: string;
  quoteName: string;
  /** The latest reference rate. */
  rate: number;
  decimals: number;
  pip: number;
  /** US dollars per one unit of the quote currency, at the same date. */
  usdPerQuote: number;
};

const UNITS = 10_000;
const MOVE_PIPS = 100;

const chip = (on: boolean) =>
  `rounded-full border px-3 py-1.5 font-mono text-[0.86rem] transition-colors ${
    on ? "border-ink bg-ink text-paper" : "border-rule bg-white text-ink hover:border-ink"
  }`;

const segment = (on: boolean) =>
  `px-3.5 py-1.5 text-[0.92rem] font-medium transition-colors ${on ? "bg-ink text-paper" : "bg-white text-ink hover:bg-paper-deep"}`;

/**
 * Chapter 4's exercise: pick a pair, a direction and a move, and read what the quote
 * means and what the move is worth. Every number comes from the rates passed in.
 */
export function QuoteLab({ pairs, asOf }: { pairs: LabPair[]; asOf: string }) {
  const [pairId, setPairId] = useState(pairs[0].id);
  const [bought, setBought] = useState(true);
  const [up, setUp] = useState(true);

  const pair = pairs.find((p) => p.id === pairId) ?? pairs[0];
  const moved = pair.rate + (up ? 1 : -1) * MOVE_PIPS * pair.pip;
  const sign = (bought ? 1 : -1) * (up ? 1 : -1);
  const inQuote = UNITS * MOVE_PIPS * pair.pip;
  const quoteDecimals = pair.quote === "JPY" ? 0 : 2;
  const amount = pair.quote === "USD" ? fmtMoney(inQuote) : `${fmtNumber(inQuote, quoteDecimals)} ${pair.quote}`;
  const pipInQuote = UNITS * pair.pip;
  const pipText = pair.quote === "USD" ? fmtMoney(pipInQuote) : `${fmtNumber(pipInQuote, quoteDecimals)} ${pair.quote}`;

  return (
    <section aria-labelledby="quote-lab-title" className="mt-7 max-w-[44rem] rounded-xl border border-rule bg-[#fbf9f4] p-5">
      <p id="quote-lab-title" className="wide text-[0.72rem] font-bold text-amber-ink">
        Try it: read a quote, then move it
      </p>

      <div role="group" aria-label="Currency pair" className="mt-3 flex flex-wrap gap-1.5">
        {pairs.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === pair.id} onClick={() => setPairId(p.id)} className={chip(p.id === pair.id)}>
            {p.label}
          </button>
        ))}
      </div>

      <p className="mt-5 font-mono text-[1.9rem] font-semibold leading-none tnum" translate="no">
        {pair.label} <span className="text-amber-ink">{fmtRate(pair.rate, pair.decimals)}</span>
      </p>
      <ul className="mt-3 space-y-1.5 text-[0.98rem] text-ink/85">
        <li>
          1 {pair.base} costs {fmtRate(pair.rate, pair.decimals)} {pair.quote}.
        </li>
        <li>
          {pair.base}, the {pair.baseName}, is the base currency. {pair.quote}, the {pair.quoteName}, is the quote currency.
        </li>
        <li>
          If the number rises, the {pair.baseName} has gained against the {pair.quoteName}. One pip is {pair.pip}.
        </li>
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule pt-4 text-[0.98rem]">
        <span>You</span>
        <span role="group" aria-label="Direction" className="inline-flex overflow-hidden rounded-md border border-ink">
          <button type="button" aria-pressed={bought} onClick={() => setBought(true)} className={segment(bought)}>
            bought
          </button>
          <button type="button" aria-pressed={!bought} onClick={() => setBought(false)} className={segment(!bought)}>
            sold
          </button>
        </span>
        <span>
          {fmtNumber(UNITS)} {pair.base} and the rate went
        </span>
        <span role="group" aria-label="Move" className="inline-flex overflow-hidden rounded-md border border-ink">
          <button type="button" aria-pressed={up} onClick={() => setUp(true)} className={segment(up)}>
            up {MOVE_PIPS} pips
          </button>
          <button type="button" aria-pressed={!up} onClick={() => setUp(false)} className={segment(!up)}>
            down {MOVE_PIPS} pips
          </button>
        </span>
      </div>

      <div aria-live="polite" className="mt-4 rounded-lg bg-paper-deep px-4 py-3">
        <p className="font-mono text-[0.95rem] tnum">
          {fmtRate(pair.rate, pair.decimals)} → {fmtRate(moved, pair.decimals)}
        </p>
        <p className={`mt-1 text-[1.15rem] font-semibold ${sign > 0 ? "text-up-ink" : "text-down-ink"}`}>
          {sign > 0 ? "A gain" : "A loss"} of {amount}
          {pair.quote === "USD" ? "" : `, about ${fmtMoney(inQuote * pair.usdPerQuote)}`}
        </p>
        <p className="mt-1 text-[0.92rem] text-muted">
          One pip on {fmtNumber(UNITS)} units is {pipText}, and the rate moved {MOVE_PIPS} pips {up ? "up" : "down"}.{" "}
          {bought ? "A buyer gains when the rate rises and loses when it falls." : "A seller gains when the rate falls and loses when it rises."}
        </p>
      </div>

      <p className="mt-3 text-[0.82rem] text-muted">
        Rates: European Central Bank reference rates of {asOf}. The spread and other costs are left out here; chapter 6 adds
        them.
      </p>
    </section>
  );
}
