"use client";

import { useState } from "react";
import { pairById, pairs } from "@/data/pairs";
import { convert, positionSize, type PerEuro } from "@/lib/calc";
import { fmtDate, fmtLots, fmtMoney, fmtNumber } from "@/lib/format";
import {
  AccountSelect,
  asAccount,
  CalculatorFrame,
  Field,
  Headline,
  merge,
  NoResult,
  NumberInput,
  PairSelect,
  parse,
  problem,
  rateForField,
  Rows,
  useUrlSync,
  withUrlState,
  type Values,
} from "./shared";

const defaults = { acct: "USD", bal: "10000", risk: "1", stop: "50", pair: "EURUSD", rate: "" };

function Form({ perEuro, asOf, initial }: { perEuro: PerEuro; asOf: string; initial: Values }) {
  const [v, setV] = useState(() => merge(defaults, initial));
  useUrlSync(v, defaults);
  const set = (key: keyof typeof defaults) => (value: string) =>
    setV((prev) => ({ ...prev, [key]: value, ...(key === "pair" || key === "acct" ? { rate: "" } : {}) }));

  const pair = pairById(v.pair) ?? pairs[0];
  const account = asAccount(v.acct);
  const marketRate = convert(perEuro, pair.quote, account);
  const sameCurrency = pair.quote === account;
  const balance = parse(v.bal);
  const risk = parse(v.risk);
  const stop = parse(v.stop);
  const rate = sameCurrency ? 1 : v.rate === "" ? marketRate : parse(v.rate);

  const errors = {
    bal: problem("Account balance", balance),
    risk: problem("Risk", risk, { limit: 100, text: "cannot be more than 100% of the account." }),
    stop: problem("Stop distance", stop),
    rate: sameCurrency ? null : problem("The conversion rate", rate),
  };
  const ok = !errors.bal && !errors.risk && !errors.stop && !errors.rate;
  const result = ok ? positionSize({ balance, riskPct: risk, stopPips: stop, pip: pair.pip, quoteToAccount: rate }) : null;

  return (
    <CalculatorFrame
      label="Position size calculator"
      form={
        <>
          <Field id="acct" label="Account currency">
            <AccountSelect id="acct" value={account} onChange={set("acct")} />
          </Field>
          <Field id="bal" label="Account balance" error={errors.bal}>
            <NumberInput id="bal" value={v.bal} onChange={set("bal")} error={errors.bal} />
          </Field>
          <Field id="risk" label="Risk per trade, %" hint="The share of the account lost if the stop is hit." error={errors.risk}>
            <NumberInput id="risk" value={v.risk} onChange={set("risk")} error={errors.risk} />
          </Field>
          <Field id="stop" label="Stop distance, pips" error={errors.stop}>
            <NumberInput id="stop" value={v.stop} onChange={set("stop")} error={errors.stop} />
          </Field>
          <Field id="pair" label="Currency pair" hint={`One pip is ${pair.pip} ${pair.quote}.`}>
            <PairSelect id="pair" value={pair.id} onChange={set("pair")} />
          </Field>
          {sameCurrency ? null : (
            <Field
              id="rate"
              label={`1 ${pair.quote} in ${account}`}
              hint={`From the ECB reference rates of ${fmtDate(asOf)}. Type over it to use your own.`}
              error={errors.rate}
            >
              <NumberInput id="rate" value={v.rate === "" ? rateForField(marketRate) : v.rate} onChange={set("rate")} error={errors.rate} />
            </Field>
          )}
        </>
      }
    >
      {result ? (
        <>
          <Headline
            name="Position size"
            value={`${fmtNumber(result.units)} units`}
            note={
              result.unitsMicro >= 1000
                ? `${fmtNumber(result.unitsMicro)} units (${fmtLots(result.unitsMicro)} lots) rounded down to whole micro lots`
                : "Less than one micro lot (1,000 units): this risk is too small to trade at that size."
            }
          />
          <Rows
            rows={[
              ["Money at risk", fmtMoney(result.riskAmount, account)],
              ["Value of one pip at this size", fmtMoney(result.pipValue, account)],
              ["Loss at the stop, in pips × pip value", fmtMoney(result.pipValue * stop, account)],
              ["Pair and stop", `${pair.label}, ${fmtNumber(stop, stop % 1 === 0 ? 0 : 1)} pips`],
            ]}
          />
          <p className="mt-4 text-[0.82rem] leading-snug text-deck-muted">
            A stop is filled at the next available price. In a fast market the loss can be larger than the amount shown.
          </p>
        </>
      ) : (
        <NoResult />
      )}
    </CalculatorFrame>
  );
}

export const PositionSizeCalculator = withUrlState(Form);
