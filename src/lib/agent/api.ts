// What the HTTP API and the MCP server share: the request schemas, the description of
// the API, and the way errors become responses.

import { getPublicOrigin } from "mcp-handler";
import { z } from "zod";
import { pairs } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { CLOSE_OUT_LEVEL, DEFAULT_LEVERAGE, LEVERAGE_OPTIONS, MICRO_LOT, START_BALANCE } from "@/lib/engine";
import { dataset } from "@/lib/rates.server";
import { absoluteUrl } from "@/site.config";
import { AgentError, LIMITS, type RunResponse } from "./run";

export const startSchema = z
  .object({
    pair: z.string().max(12).optional().describe('A pair such as "EUR/USD", or "random". Default EUR/USD, or random in blind mode.'),
    scenario: z.string().max(60).optional().describe("A scenario slug from GET /api/v1. Sets the pair, the start and the length."),
    start: z.string().max(10).optional().describe('Day 0 as YYYY-MM-DD (moved to the next published day), or "random". Default random.'),
    days: z.number().int().min(LIMITS.minDays).max(LIMITS.maxDays).optional().describe(`Days to play. Default ${LIMITS.defaultDays}.`),
    blind: z.boolean().optional().describe("Hide the pair, the dates and the price level until the session ends."),
    seed: z.number().int().min(0).max(2 ** 31 - 1).optional().describe("Makes a random pair and start repeatable."),
    leverage: z.literal([...LEVERAGE_OPTIONS]).optional().describe(`Maximum leverage. Default ${DEFAULT_LEVERAGE}.`),
    spreadPips: z.number().min(0).max(500).optional().describe("Assumed spread in pips. Default depends on the pair."),
    history: z.number().int().min(0).max(LIMITS.maxHistory).optional().describe(`Days of rates before day 0 in the first response. Default ${LIMITS.defaultHistory}.`),
  })
  .strict();

const order = z
  .object({
    type: z.enum(["buy", "sell"]),
    riskPct: z.number().min(0.1).max(100).describe("Percent of the balance lost if the stop is hit at its level."),
    stopPips: z.number().min(1).max(10_000).optional().describe("Stop distance in pips. Not available in blind mode."),
    stopPct: z.number().gt(0).max(50).optional().describe("Stop distance as a percent of today's mid price."),
    targetR: z.number().min(0.1).max(20).nullable().optional().describe("Target as a multiple of the stop distance, or null for none."),
  })
  .strict();

export const actionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hold") }).strict(),
  order,
  z.object({ type: z.literal("close") }).strict(),
  z.object({ type: z.literal("end") }).strict(),
]);

export const stepSchema = z
  .object({
    token: z.string().min(1).max(20_000).describe("The token from the previous response, unchanged."),
    action: actionSchema.optional().describe('What to do on the current day. Default {"type":"hold"}.'),
    days: z.number().int().min(0).max(LIMITS.maxStepDays).optional().describe("Days to move forward after the action. Default 1."),
  })
  .strict();

/** The API's own description, served at GET /api/v1 and by the MCP tool get_markets. */
export function describeApi() {
  return {
    name: "Forex Player agent API",
    version: "v1",
    docs: absoluteUrl("/agents"),
    endpoints: {
      describe: "GET /api/v1",
      start: "POST /api/v1/sessions",
      step: "POST /api/v1/sessions/step",
      mcp: "/mcp (MCP over Streamable HTTP)",
    },
    data: {
      source: "European Central Bank, euro foreign exchange reference rates",
      sourceUrl: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
      firstDate: dataset.firstDate,
      lastDate: dataset.lastDate,
      frequency: "One rate per working day. Pairs without the euro are calculated from two reference rates.",
    },
    rules: {
      startBalance: START_BALANCE,
      accountCurrency: "USD",
      leverageOptions: LEVERAGE_OPTIONS,
      defaultLeverage: DEFAULT_LEVERAGE,
      positions: "One at a time.",
      sizing: `Units = (balance × riskPct / 100) / (stop distance × the US dollar value of one unit of the quote currency), rounded down to ${MICRO_LOT.toLocaleString("en-US")}.`,
      fills: "At the day's mid rate plus half the spread when buying, minus half when selling.",
      stopsAndTargets: "Checked once a day. A trade closes at the first daily rate at or beyond its level, not at the level.",
      closeOut: `When equity falls to ${CLOSE_OUT_LEVEL * 100}% of the position's margin.`,
      wipedOut: "A loss larger than the balance sets it to zero and ends the session.",
      notModelled: "Financing of positions held overnight, commissions, slippage beyond the daily rate.",
      methodology: absoluteUrl("/methodology"),
    },
    limits: LIMITS,
    pairs: pairs.map((p) => ({ pair: p.label, pip: p.pip, defaultSpreadPips: p.spread, group: p.group })),
    scenarios: scenarios.map((s) => ({
      scenario: s.slug,
      title: s.short,
      pair: pairs.find((p) => p.id === s.pairId)?.label ?? s.pairId,
      start: s.start,
      days: s.length,
      page: absoluteUrl(scenarioPath(s)),
    })),
  };
}

// ── HTTP ────────────────────────────────────────────────────────────────────

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

function errorBody(code: string, message: string) {
  return { error: { code, message, docs: absoluteUrl("/agents") } };
}

/** Explains the first problems zod found, in one line. */
export function describeIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 3)
    .map((issue) => `${issue.path.length ? issue.path.join(".") : "body"}: ${issue.message}`)
    .join("; ");
}

/** Runs one POST request: reads and checks the body, calls `run`, turns errors into JSON. */
export async function handlePost<T>(request: Request, schema: z.ZodType<T>, run: (input: T, origin: string) => RunResponse): Promise<Response> {
  const text = await request.text();
  if (text.length > 32_000) return json(errorBody("too_large", "The request body is larger than 32 KB."), 413);
  let body: unknown;
  try {
    body = text.trim() ? JSON.parse(text) : {};
  } catch {
    return json(errorBody("bad_json", "The request body is not valid JSON."), 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json(errorBody("bad_request", describeIssues(parsed.error)), 400);
  try {
    return json(run(parsed.data, getPublicOrigin(request)));
  } catch (error) {
    if (error instanceof AgentError) return json(errorBody(error.code, error.message), error.status);
    console.error(error);
    return json(errorBody("server_error", "Something went wrong on the server."), 500);
  }
}
