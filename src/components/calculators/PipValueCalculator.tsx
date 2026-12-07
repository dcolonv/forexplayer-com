"use client";

import { useState } from "react";
import { pairById, pairs } from "@/data/pairs";
import { convert, pipValue, type PerEuro } from "@/lib/calc";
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

const defaults = { pair: "EURUSD", units: "100000", acct: "USD", rate: "" };

function Form({ perEuro, asOf, initial }: { perEuro: PerEuro; asOf: string; initial: Values }) {
  const [v, setV] = useState(() => merge(defaults, initial));
  useUrlSync(v, defaults);
  const set = (key: keyof typeof defaults) => (value: string) =>
    setV((prev) => ({ ...prev, [key]: value, ...(key === "pair" || key === "acct" ? { rate: "" } : {}) }));

  const pair = pairById(v.pair) ?? pairs[0];
  const account = asAccount(v.acct);
  const marketRate = convert(perEuro, pair.quote, account);
  const sameCurrency = pair.quote === account;
  const units = parse(v.units);
  const rate = sameCurrency ? 1 : v.rate === "" ? marketRate : parse(v.rate);
  const errors = { units: problem("Position size", units), rate: sameCurrency ? null : problem("The conversion rate", rate) };
  const ok = !errors.units && !errors.rate;
  const value = ok ? pipValue({ units, pip: pair.pip, quoteToAccount: rate }) : null;
  const perLot = (size: number) => fmtMoney(pipValue({ units: size, pip: pair.pip, quoteToAccount: rate }), account);

  return (
    <CalculatorFrame
      label="Pip value calculator"
      form={
        <>
          <Field id="pair" label="Currency pair" hint={`One pip is ${pair.pip} ${pair.quote}.`}>
            <PairSelect id="pair" value={pair.id} onChange={set("pair")} />
          </Field>
          <Field id="units" label="Position size, units" hint="100,000 units is one standard lot." error={errors.units}>
            <NumberInput id="units" value={v.units} onChange={set("units")} error={errors.units} />
          </Field>
          <Field id="acct" label="Account currency">
            <AccountSelect id="acct" value={account} onChange={set("acct")} />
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
      {value !== null ? (
        <>
          <Headline
            name="Value of one pip"
            value={fmtMoney(value, account)}
            note={`for ${fmtNumber(units)} units (${fmtLots(units)} lots) of ${pair.label}`}
          />
          <Rows
            rows={[
              ["Standard lot, 100,000 units", perLot(100_000)],
              ["Mini lot, 10,000 units", perLot(10_000)],
              ["Micro lot, 1,000 units", perLot(1_000)],
              ["A 50-pip move at your size", fmtMoney(value * 50, account)],
            ]}
          />
        </>
      ) : (
        <NoResult />
      )}
    </CalculatorFrame>
  );
}

export const PipValueCalculator = withUrlState(Form);
