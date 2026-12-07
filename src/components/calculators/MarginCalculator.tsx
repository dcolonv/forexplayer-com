"use client";

import { useState } from "react";
import { pairById, pairs } from "@/data/pairs";
import { convert, marginRequired, type PerEuro } from "@/lib/calc";
import { fmtDate, fmtMoney, fmtNumber, fmtPct } from "@/lib/format";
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

const defaults = { pair: "EURUSD", units: "100000", lev: "30", acct: "USD", rate: "" };

function Form({ perEuro, asOf, initial }: { perEuro: PerEuro; asOf: string; initial: Values }) {
  const [v, setV] = useState(() => merge(defaults, initial));
  useUrlSync(v, defaults);
  const set = (key: keyof typeof defaults) => (value: string) =>
    setV((prev) => ({ ...prev, [key]: value, ...(key === "pair" || key === "acct" ? { rate: "" } : {}) }));

  const pair = pairById(v.pair) ?? pairs[0];
  const account = asAccount(v.acct);
  const marketRate = convert(perEuro, pair.base, account);
  const sameCurrency = pair.base === account;
  const units = parse(v.units);
  const leverage = parse(v.lev);
  const rate = sameCurrency ? 1 : v.rate === "" ? marketRate : parse(v.rate);
  const errors = {
    units: problem("Position size", units),
    lev: problem("Leverage", leverage),
    rate: sameCurrency ? null : problem("The conversion rate", rate),
  };
  const ok = !errors.units && !errors.lev && !errors.rate;
  const margin = ok ? marginRequired({ units, baseToAccount: rate, leverage }) : null;
  const at = (l: number) => fmtMoney(marginRequired({ units, baseToAccount: rate, leverage: l }), account);

  return (
    <CalculatorFrame
      label="Margin calculator"
      form={
        <>
          <Field id="pair" label="Currency pair">
            <PairSelect id="pair" value={pair.id} onChange={set("pair")} />
          </Field>
          <Field id="units" label="Position size, units" hint="100,000 units is one standard lot." error={errors.units}>
            <NumberInput id="units" value={v.units} onChange={set("units")} error={errors.units} />
          </Field>
          <Field id="lev" label="Leverage, to 1" hint="Type 30 for 30:1." error={errors.lev}>
            <NumberInput id="lev" value={v.lev} onChange={set("lev")} error={errors.lev} />
          </Field>
          <Field id="acct" label="Account currency">
            <AccountSelect id="acct" value={account} onChange={set("acct")} />
          </Field>
          {sameCurrency ? null : (
            <Field
              id="rate"
              label={`1 ${pair.base} in ${account}`}
              hint={`From the ECB reference rates of ${fmtDate(asOf)}. Type over it to use your own.`}
              error={errors.rate}
            >
              <NumberInput id="rate" value={v.rate === "" ? rateForField(marketRate) : v.rate} onChange={set("rate")} error={errors.rate} />
            </Field>
          )}
        </>
      }
    >
      {margin !== null ? (
        <>
          <Headline
            name="Margin required"
            value={fmtMoney(margin, account)}
            note={`${fmtPct(100 / leverage, 2, false)} of a position worth ${fmtMoney(units * rate, account)}`}
          />
          <Rows
            rows={[
              ["At 20:1", at(20)],
              ["At 30:1", at(30)],
              ["At 50:1", at(50)],
              ["With no leverage, 1:1", at(1)],
              ["Close-out level at 50% of margin", fmtMoney(margin / 2, account)],
            ]}
          />
          <p className="mt-4 text-[0.82rem] leading-snug text-deck-muted">
            {fmtNumber(units)} units of {pair.label}. Margin is tied up while the position is open; it is not the most
            the position can lose.
          </p>
        </>
      ) : (
        <NoResult />
      )}
    </CalculatorFrame>
  );
}

export const MarginCalculator = withUrlState(Form);
