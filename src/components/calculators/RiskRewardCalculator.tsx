"use client";

import { useState } from "react";
import { breakevenWinRate, expectancyR } from "@/lib/calc";
import { fmtNumber, fmtPct, fmtR } from "@/lib/format";
import { CalculatorFrame, Field, Headline, merge, NoResult, NumberInput, parse, problem, Rows, useUrlSync, withUrlState, type Values } from "./shared";

const defaults = { risk: "50", reward: "100", win: "40" };

function Form({ initial }: { initial: Values }) {
  const [v, setV] = useState(() => merge(defaults, initial));
  useUrlSync(v, defaults);
  const set = (key: keyof typeof defaults) => (value: string) => setV((prev) => ({ ...prev, [key]: value }));

  const risk = parse(v.risk);
  const reward = parse(v.reward);
  const win = parse(v.win);
  const errors = {
    risk: problem("The stop distance", risk),
    reward: problem("The target distance", reward),
    win: !Number.isFinite(win) || win < 0 || win > 100 ? "Win rate must be a number from 0 to 100." : null,
  };
  const ok = !errors.risk && !errors.reward && !errors.win;
  const ratio = ok ? reward / risk : null;
  const breakeven = ratio !== null ? breakevenWinRate(ratio) * 100 : null;
  const expectancy = ratio !== null ? expectancyR(win / 100, ratio) : null;

  return (
    <CalculatorFrame
      label="Risk-reward calculator"
      form={
        <>
          <Field id="risk" label="Stop distance" hint="In pips, or any unit, as long as both use the same." error={errors.risk}>
            <NumberInput id="risk" value={v.risk} onChange={set("risk")} error={errors.risk} />
          </Field>
          <Field id="reward" label="Target distance" error={errors.reward}>
            <NumberInput id="reward" value={v.reward} onChange={set("reward")} error={errors.reward} />
          </Field>
          <Field id="win" label="Win rate, %" hint="The share of trades that reach the target." error={errors.win}>
            <NumberInput id="win" value={v.win} onChange={set("win")} error={errors.win} />
          </Field>
        </>
      }
    >
      {ratio !== null && breakeven !== null && expectancy !== null ? (
        <>
          <Headline
            name="Breakeven win rate"
            value={fmtPct(breakeven, 2, false)}
            note={`at a reward-to-risk ratio of ${fmtNumber(ratio, 2)} to 1, before costs`}
          />
          <Rows
            rows={[
              ["Reward-to-risk ratio", `${fmtNumber(ratio, 2)} : 1`],
              ["Your win rate", fmtPct(win, win % 1 === 0 ? 0 : 1, false)],
              ["Expectancy per trade", fmtR(expectancy)],
              ["Over 100 trades", fmtR(expectancy * 100)],
            ]}
          />
          <p className="mt-4 text-[0.82rem] leading-snug text-deck-muted">
            {expectancy > 0
              ? "At these numbers the average trade gains. The win rate is the part nobody can know in advance."
              : expectancy < 0
                ? "At these numbers the average trade loses, however large the winners look."
                : "At these numbers the average trade breaks even before costs."}{" "}
            R is the amount risked on one trade.
          </p>
        </>
      ) : (
        <NoResult />
      )}
    </CalculatorFrame>
  );
}

export const RiskRewardCalculator = withUrlState(Form);
