// Real responses for the examples on /agents, made by running sessions through the API code
// at build time, so the documentation cannot drift from what the API returns. Encrypting a
// token draws random bytes, which Cache Components allows only inside a cached function.

import { cacheLife } from "next/cache";
import { absoluteUrl } from "@/site.config";
import { startRun, stepRun, type RunResponse } from "./run";

const TOKEN = "<token>";

/** A response as printed in the docs: the token replaced and long rate lists shortened. */
function forDocs(r: RunResponse, keepRates = 3): Record<string, unknown> {
  const rates = r.observation.rates;
  return {
    ...r,
    token: TOKEN,
    observation: {
      ...r.observation,
      rates: rates.length > keepRates ? rates.slice(-keepRates) : rates,
    },
    runUrl: r.runUrl ? absoluteUrl(`/agents/run?t=${TOKEN}`) : null,
  };
}

export async function agentExamples() {
  "use cache";
  cacheLife("max");
  const origin = absoluteUrl("/").replace(/\/$/, "");

  // The Swiss franc example of docs/SPEC.md, as two calls.
  const francStart = startRun({ pair: "EUR/CHF", start: "2015-01-14", days: 30, history: 2 }, origin);
  const francStep = stepRun({ token: francStart.token, action: { type: "buy", riskPct: 1, stopPips: 100 } }, origin);
  const francEnd = stepRun({ token: francStep.token, action: { type: "end" } }, origin);

  const blindStart = startRun({ blind: true, seed: 2026, days: 60, history: 2 }, origin);

  // How long tokens get: a new session, then the same session after round trips.
  const ROUND_TRIPS = 20;
  let r = startRun({ pair: "EUR/USD", start: "2010-01-04", days: 250, history: 0 }, origin);
  const freshLength = r.token.length;
  for (let k = 0; k < ROUND_TRIPS; k++) {
    r = stepRun({ token: r.token, action: { type: "buy", riskPct: 1, stopPips: 400 } }, origin);
    if (r.observation.position) r = stepRun({ token: r.token, action: { type: "close" } }, origin);
  }
  const perTrade = Math.round((r.token.length - freshLength) / ROUND_TRIPS);

  const opened = francStep.events.find((e) => e.type === "opened");
  const closed = francStep.events.find((e) => e.type === "closed");
  if (!opened || opened.type !== "opened" || !closed || closed.type !== "closed" || closed.closedBy !== "stop")
    throw new Error("the Swiss franc example no longer closes at its stop: rewrite the example on /agents");

  return {
    francStart: forDocs(francStart),
    francStep: forDocs(francStep),
    francEnd: (({ events, done, report, runUrl }) => ({ "…": "token, session and observation as before", events, done, report, runUrl }))(
      forDocs(francEnd) as RunResponse,
    ),
    franc: { opened, closed, entryDate: francStart.observation.date!, exitDate: francStep.observation.date! },
    blindStart: forDocs(blindStart),
    tokens: { freshLength, perTrade },
  };
}
