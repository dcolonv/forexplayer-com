import { createMcpHandler, getPublicOrigin } from "mcp-handler";
import { z } from "zod";
import { describeApi, startSchema, stepSchema } from "@/lib/agent/api";
import { AgentError, startRun, stepRun, type RunResponse } from "@/lib/agent/run";
import { absoluteUrl, site } from "@/site.config";

// The same sessions as the HTTP API, as MCP tools. Stateless like the API: the session
// travels in the token, which the model passes back on every call.

const instructions = `Forex Player replays real daily exchange rates (European Central Bank reference rates) so an agent can trade them on paper with a $10,000 account. Call get_markets for the pairs, scenarios and rules. Call start_session, then call step_session once per decision until "done" is true; the last response has the report and a link to a page that shows the run. Every response has a "token": pass it to the next step_session call exactly as received. Prices only move when you step, one published day at a time. Nothing here is investment advice, and a result says nothing about trading with real money. Docs: ${absoluteUrl("/agents")}`;

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false };

function text(data: unknown, isError = false) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }], ...(isError ? { isError: true } : {}) };
}

function run(fn: () => RunResponse) {
  try {
    return text(fn());
  } catch (error) {
    if (error instanceof AgentError) return text({ error: { code: error.code, message: error.message } }, true);
    console.error(error);
    return text({ error: { code: "server_error", message: "Something went wrong on the server." } }, true);
  }
}

const originOf = (req: Request | undefined) => (req ? getPublicOrigin(req) : site.url);

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "get_markets",
      {
        title: "Pairs, scenarios and rules",
        description: "Lists the 14 currency pairs, the dated scenarios that can be replayed, the date range of the data, the trading rules and the limits.",
        inputSchema: z.object({}).strict(),
        annotations,
      },
      async () => text(describeApi()),
    );

    server.registerTool(
      "start_session",
      {
        title: "Start a replay session",
        description:
          "Starts a paper-trading session on past daily rates. Choose a pair and start date, a scenario, or a random start; set blind to true to hide the pair, the dates and the price level until the end. Returns a token, the rates before day 0 and day 0 itself, and the account.",
        inputSchema: startSchema,
        annotations,
      },
      async (input, ctx) => run(() => startRun(input, originOf(ctx.http?.req))),
    );

    server.registerTool(
      "step_session",
      {
        title: "Act and move forward",
        description:
          'Takes one action on the current day (hold, buy, sell, close or end), then moves forward a number of days (default 1). Orders are sized from riskPct and the stop: stopPips, or stopPct in blind mode. Returns the new token, the rates revealed, any trades opened or closed, and when the session is done, the report and runUrl. Pass the token from the previous response exactly as received.',
        inputSchema: stepSchema,
        annotations,
      },
      async (input, ctx) => run(() => stepRun(input, originOf(ctx.http?.req))),
    );
  },
  { serverInfo: { name: "forex-player", version: "1.0.0" }, instructions, maxSubscriptions: 0 },
);

const MCP_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Max-Age": "86400",
};

async function withCors(request: Request): Promise<Response> {
  const response = await handler(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(MCP_CORS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export { withCors as DELETE, withCors as GET, withCors as POST };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: MCP_CORS });
}
