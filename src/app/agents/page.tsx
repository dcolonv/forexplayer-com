import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Callout, Container, Ext, Faq, PageIntro, SectionTitle, Sources, type FaqItem, type Source } from "@/components/ui";
import { pairs } from "@/data/pairs";
import { scenarioBySlug, scenarioPath } from "@/data/scenarios";
import { agentExamples } from "@/lib/agent/examples.server";
import { LIMITS } from "@/lib/agent/run";
import { DEFAULT_LEVERAGE, LEVERAGE_OPTIONS, START_BALANCE } from "@/lib/engine";
import { fmtDate, fmtMoney, fmtNumber, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { articleSchema, breadcrumbSchema, faqSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/site.config";

const path = "/agents";
const title = "Test a forex trading agent on real past rates";
const description =
  "A free API and MCP server for testing an AI trading agent on real daily exchange rates, one day at a time, with blind mode and a full report.";
const published = "2026-12-07";
const updated = "2026-12-07";

export const metadata = pageMetadata({ title, description, path, article: { published, modified: updated } });

const API = absoluteUrl("/api/v1");
const MCP = absoluteUrl("/mcp");
const SEC_BULLETIN =
  "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/foreign";
const ECB_RATES = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";
const MCP_SITE = "https://modelcontextprotocol.io/";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Test an agent", path },
];

const contents = [
  { id: "how-it-works", label: "How a session works" },
  { id: "quick-start", label: "Quick start" },
  { id: "mcp", label: "Connect over MCP" },
  { id: "blind-mode", label: "Blind mode" },
  { id: "example", label: "Example: the franc" },
  { id: "reference", label: "Reference" },
  { id: "results", label: "What a result means" },
  { id: "fair-use", label: "Privacy and fair use" },
  { id: "questions", label: "Questions" },
];

const franc = scenarioBySlug("swiss-franc-2015");

const faq: FaqItem[] = [
  {
    question: "Is it free, and do I need a key?",
    answer: "It is free, with no sign-up and no key. Send JSON to the endpoints and read JSON back, or connect an MCP client to the server.",
  },
  {
    question: "Can my agent see prices after the current day?",
    answer:
      "No. Each response holds the rates up to the current day and nothing later. The session travels in an encrypted token, so its contents cannot be read or changed either: a changed token is refused.",
  },
  {
    question: "Which models and frameworks does it work with?",
    answer:
      "Any program that can send an HTTP request, and any MCP client that supports remote servers. The agent can be a language model, a rule-based script or a trained model; the API only sees its decisions.",
  },
  {
    question: "Is there intraday data?",
    answer:
      "No. There is one rate per working day, the European Central Bank's reference rate. Stops and targets are checked once a day, so an agent that depends on intraday moves cannot be tested here.",
  },
  {
    question: "Why did a trade lose more than the risk my agent set?",
    answer:
      "Because a stop is checked against the next daily rate, and when the rate jumps past the stop the trade closes at that rate, not at the stop. The Swiss franc example on this page shows one.",
  },
  {
    question: "Does a good result mean the agent will make money with real money?",
    answer:
      "No. A replay is a test on one stretch of the past under simplified rules. It can show that an agent follows its own rules and how it handles known events; it cannot show that the agent will profit in a live market, where most retail accounts lose money.",
  },
  {
    question: "Can I share a finished run?",
    answer:
      "Yes. When a session ends the response includes runUrl, a page with the chart, the statistics and every trade. The whole run is in the link, so anyone who has it can open it.",
  },
];

const sources: Source[] = [
  { label: "European Central Bank, euro foreign exchange reference rates", url: ECB_RATES },
  { label: "US Securities and Exchange Commission, investor bulletin on forex trading for individual investors (2011)", url: SEC_BULLETIN },
  { label: "Model Context Protocol, official site", url: MCP_SITE },
];

function Code({ title: label, children }: { title: string; children: string }) {
  return (
    <figure className="mt-5 max-w-3xl">
      <figcaption className="font-mono text-[0.78rem] font-semibold text-muted">{label}</figcaption>
      <div role="region" aria-label={label} tabIndex={0} className="mt-1.5 max-h-[34rem] overflow-auto rounded-lg bg-deck focus-visible:outline-2">
        <pre className="p-4 font-mono text-[0.8rem] leading-relaxed text-deck-text">
          <code>{children}</code>
        </pre>
      </div>
    </figure>
  );
}

function Section({ id, kicker, heading, children }: { id: string; kicker: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-14 scroll-mt-6">
      <SectionTitle id={id} kicker={kicker}>
        {heading}
      </SectionTitle>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-wrap mt-5">
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const c = (text: string) => <code className="font-mono text-[0.85em]">{text}</code>;

const json = (value: unknown) => JSON.stringify(value, null, 2);

export default async function AgentsPage() {
  const ex = await agentExamples();
  const { opened, closed } = ex.franc;
  const chf = pairs.find((p) => p.id === "EURCHF")!;
  const plannedRisk = opened.riskAtStop;

  const curl = `# What the API offers: pairs, scenarios, rules and limits
curl ${API}

# Start a session: EUR/USD from the first working day of 2008, for 250 days
curl -X POST ${API}/sessions \\
  -H 'Content-Type: application/json' \\
  -d '{"pair": "EUR/USD", "start": "2008-01-02", "days": 250}'

# Buy, risking 1% of the balance with a 50-pip stop and a target at 2R,
# then move forward one day
curl -X POST ${API}/sessions/step \\
  -H 'Content-Type: application/json' \\
  -d '{"token": "<token from the last response>",
       "action": {"type": "buy", "riskPct": 1, "stopPips": 50, "targetR": 2}}'`;

  const python = `import requests

API = "${API}"

def post(path, body):
    res = requests.post(API + path, json=body, timeout=30)
    data = res.json()
    if not res.ok:
        raise RuntimeError(f'{data["error"]["code"]}: {data["error"]["message"]}')
    return data

def decide(rates, observation):
    """Your agent. rates holds every rate seen so far, oldest first."""
    # For example: {"type": "buy", "riskPct": 1, "stopPips": 50, "targetR": 2}
    return {"type": "hold"}

r = post("/sessions", {"pair": "random", "days": 250, "seed": 1})
rates = r["observation"]["rates"]
while not r["done"]:
    r = post("/sessions/step", {"token": r["token"], "action": decide(rates, r["observation"])})
    rates += r["observation"]["rates"]

print(r["report"]["returnPct"], r["report"]["trades"], r["runUrl"])`;

  const typescript = `const API = "${API}";

async function post(path: string, body: unknown) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(\`\${data.error.code}: \${data.error.message}\`);
  return data;
}

type Rate = { day: number; date?: string; rate: number };

// Your agent. rates holds every rate seen so far, oldest first.
function decide(rates: Rate[], observation: Record<string, unknown>) {
  return { type: "hold" };
}

let r = await post("/sessions", { scenario: "swiss-franc-2015" });
const rates: Rate[] = [...r.observation.rates];
while (!r.done) {
  r = await post("/sessions/step", { token: r.token, action: decide(rates, r.observation) });
  rates.push(...r.observation.rates);
}
console.log(r.report.returnPct, r.report.trades, r.runUrl);`;

  const mcpConfig = json({ mcpServers: { "forex-player": { url: MCP } } });
  const mcpRemote = json({ mcpServers: { "forex-player": { command: "npx", args: ["-y", "mcp-remote", MCP] } } });

  return (
    <Container>
      <JsonLd data={graph(articleSchema({ title, description, path, published, modified: updated }), breadcrumbSchema(crumbs), faqSchema(faq))} />
      <article>
        <PageIntro
          crumbs={crumbs}
          eyebrow="For developers"
          title={title}
          updated={updated}
          lead={
            <>
              Building an AI agent that trades currencies? Test it on real history first. Your agent plays the same replays as
              the Player: real daily exchange rates, revealed one day at a time, on a {fmtMoney(START_BALANCE, "USD", 0)} paper
              account under the same rules. It works over plain HTTP or as an MCP server, needs no key, and the server stores
              nothing.
            </>
          }
        />

        <dl className="grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["No look-ahead", "The agent receives the rates up to the current day and nothing after it. The next day appears only when it acts."],
            [
              "Real rates",
              `European Central Bank reference rates for ${pairs.length} pairs, from ${fmtDate(dataset.firstDate)} to ${fmtDate(dataset.lastDate)}.`,
            ],
            [
              "The Player's rules",
              `Positions sized by risk, leverage up to ${DEFAULT_LEVERAGE}:1 by default, an assumed spread, stops checked once a day.`,
            ],
            ["Nothing stored", "No sign-up and no key. The session travels in an encrypted token that the agent sends back each time."],
          ].map(([name, text]) => (
            <div key={name} className="rounded-lg border border-rule bg-[#fbf9f4] px-4 py-3">
              <dt className="font-semibold">{name}</dt>
              <dd className="mt-1 text-[0.95rem] leading-snug text-ink/80">{text}</dd>
            </div>
          ))}
        </dl>

        <nav aria-labelledby="contents-title" className="mt-8 max-w-5xl rounded-2xl bg-deck p-5 text-deck-text sm:p-6">
          <h2 id="contents-title" className="wide text-[0.72rem] font-bold text-amber">
            On this page
          </h2>
          <ol className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {contents.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="flex items-baseline gap-3 border-b border-deck-line py-2 text-[0.95rem] hover:text-amber">
                  <span aria-hidden="true" className="font-mono text-[0.78rem] font-semibold text-amber tnum">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Section id="how-it-works" kicker="01" heading="How a session works">
          <div className="prose max-w-3xl">
            <ol>
              <li>
                <strong>Start a session.</strong> Choose a pair and a start date, one of the{" "}
                <Link href="/scenarios">scenarios</Link>, or a random start. The response holds the rates before day 0, day
                0 itself, the account, and a token.
              </li>
              <li>
                <strong>Let the agent decide.</strong> Hold, buy, sell, close or end. An order says what share of the balance
                to risk and how far away the stop goes; the position size follows from those two, as in the Player.
              </li>
              <li>
                <strong>Send the decision with the token.</strong> The server applies it at the current day&rsquo;s rate,
                moves forward one day (or as many as you ask), and returns what happened, the newly revealed rates, and a new
                token.
              </li>
              <li>
                <strong>Repeat until {c("done")} is true.</strong> The last response holds the report and{" "}
                {c("runUrl")}, a page that shows the run.
              </li>
            </ol>
            <p>
              Every rule is the Player&rsquo;s, applied by the same code: sizing, fills at the mid rate plus or minus half
              the spread, margin, close-out, and stops and targets checked against each day&rsquo;s rate.{" "}
              <Link href="/methodology">How the Player works</Link> has each rule with its formula. Leverage can be any of{" "}
              {LEVERAGE_OPTIONS.join(", ")} to 1.
            </p>
          </div>
        </Section>

        <Section id="quick-start" kicker="02" heading="Quick start">
          <div className="prose max-w-3xl">
            <p>
              The API has three endpoints. Requests and responses are JSON, and every response to a session call carries a
              new token for the next one.
            </p>
          </div>
          <Table
            caption="Endpoints"
            head={["Method", "Address", "What it does"]}
            rows={[
              ["GET", c("/api/v1"), "Describes the API: pairs, scenarios, rules, limits and the dates the data covers."],
              ["POST", c("/api/v1/sessions"), "Starts a session."],
              ["POST", c("/api/v1/sessions/step"), "Takes one action on the current day, then moves forward."],
            ]}
          />
          <Code title="curl">{curl}</Code>
          <Code title="Python, with requests">{python}</Code>
          <Code title="TypeScript, with fetch">{typescript}</Code>
          <div className="prose mt-5 max-w-3xl">
            <p>
              Each response returns only the rates revealed since the previous one, so the agent keeps its own list, as the
              loops above do. A refused order (status 422) or a bad request (400) changes nothing: send the same token again
              with a different action.
            </p>
          </div>
        </Section>

        <Section id="mcp" kicker="03" heading="Connect an agent over MCP">
          <div className="prose max-w-3xl">
            <p>
              The same sessions are available as tools on an <Ext href={MCP_SITE}>MCP</Ext> server, so a model in an MCP
              client can trade a replay itself. The server is at {c(MCP)}, over Streamable HTTP, with no sign-in. In Claude
              Code:
            </p>
          </div>
          <Code title="Claude Code">{`claude mcp add --transport http forex-player ${MCP}`}</Code>
          <div className="prose mt-5 max-w-3xl">
            <p>
              Clients configured with a JSON file usually take the address as {c("url")}; the exact field names vary by
              client, so check its documentation. A client that only starts local servers can reach this one through the{" "}
              {c("mcp-remote")} package.
            </p>
          </div>
          <Code title="Remote server">{mcpConfig}</Code>
          <Code title="Through mcp-remote">{mcpRemote}</Code>
          <Table
            caption="MCP tools"
            head={["Tool", "Same as", "What it does"]}
            rows={[
              [c("get_markets"), c("GET /api/v1"), "Pairs, scenarios, rules and limits."],
              [c("start_session"), c("POST /api/v1/sessions"), "Starts a session. Takes the same fields."],
              [c("step_session"), c("POST /api/v1/sessions/step"), "Acts and moves forward. Takes the same fields."],
            ]}
          />
          <div className="mt-5 max-w-3xl">
            <Callout title="The model carries the token">
              Over MCP the model copies the token from one result into the next call. A new session&rsquo;s token is about{" "}
              {ex.tokens.freshLength} characters, and each trade adds about {ex.tokens.perTrade}. That suits short sessions and
              exploring; for long sessions with many trades, a script that calls the HTTP API and asks the model only for
              decisions is more reliable.
            </Callout>
          </div>
        </Section>

        <Section id="blind-mode" kicker="04" heading="Blind mode">
          <div className="prose max-w-3xl">
            <p>
              Language models have read a great deal about past markets. Told &ldquo;EUR/CHF, January 2015&rdquo;, a model may
              already know what happened next, and a test on that session measures its memory, not its judgement. Start a
              session with {c('"blind": true')} and the API hides what would give the history away:
            </p>
            <ul>
              <li>the pair, the dates and the scenario;</li>
              <li>
                the price level: every price is an index, the day&rsquo;s rate divided by the rate on day 0 and multiplied by
                100;
              </li>
              <li>the pip size and the spread in pips, so stops are given as {c("stopPct")}, a percentage of the price.</li>
            </ul>
            <p>
              Without a pair or a start date, a blind session draws both at random. Add a {c("seed")} to draw the same
              session again, for example to compare two agents on identical days. The report at the end reveals the real
              pair, dates and prices.
            </p>
            <p>
              Blind mode removes the easy clues, not every clue. The shape of the series could in principle be matched
              against the public rates; the gap between bid and ask and the size of daily moves hint at the kind of pair; and
              results are still in US dollars.
            </p>
          </div>
          <Code title="Start of a blind session (rates shortened)">{json(ex.blindStart)}</Code>
        </Section>

        <Section id="example" kicker="05" heading="Example: the Swiss franc in three calls">
          <div className="prose max-w-3xl">
            <p>
              On {fmtDate(ex.franc.entryDate)} the agent buys {chf.label}, risking 1% of the balance with a stop 100 pips
              below the price. Rounded down to whole micro lots, that is {fmtNumber(opened.units)} units, set to lose{" "}
              {fmtMoney(plannedRisk)} at the stop. The next reference rate, on {fmtDate(ex.franc.exitDate)}, is far below the
              stop, so the trade closes at that rate, {fmtRate(closed.price, chf.decimals)}, for{" "}
              {fmtSignedMoney(closed.result)}, or {fmtR(closed.r)} where the plan was to lose at most 1R.
              {franc ? (
                <>
                  {" "}
                  That was the day the Swiss National Bank ended its minimum exchange rate of 1.20 francs per euro;{" "}
                  <Link href={scenarioPath(franc)}>the scenario</Link> tells the story.
                </>
              ) : null}{" "}
              An agent that sizes every trade as if the stop will hold needs to meet days like this one.
            </p>
          </div>
          <Code title="1. POST /api/v1/sessions">{json({ pair: "EUR/CHF", start: "2015-01-14", days: 30, history: 2 })}</Code>
          <Code title="Response (token shortened)">{json(ex.francStart)}</Code>
          <Code title="2. POST /api/v1/sessions/step">{json({ token: "<token>", action: { type: "buy", riskPct: 1, stopPips: 100 } })}</Code>
          <Code title="Response">{json(ex.francStep)}</Code>
          <Code title="3. POST /api/v1/sessions/step">{json({ token: "<token>", action: { type: "end" } })}</Code>
          <Code title="Response, shortened to the report">{json(ex.francEnd)}</Code>
        </Section>

        <Section id="reference" kicker="06" heading="Reference">
          <h3 className="mt-6 text-[1.2rem] font-semibold">Starting a session</h3>
          <Table
            caption="Fields for POST /api/v1/sessions"
            head={["Field", "Default", "Meaning"]}
            rows={[
              [c("pair"), "EUR/USD, or random in blind mode", `One of the ${pairs.length} pairs, as "EUR/USD" or "EURUSD", or "random".`],
              [c("scenario"), "none", "A scenario's slug, listed by GET /api/v1. Sets the pair, the start and the length; cannot be combined with pair or start."],
              [c("start"), "random", "Day 0, as YYYY-MM-DD, or \"random\". A day without a rate moves to the next published day."],
              [c("days"), `${LIMITS.defaultDays}, or the scenario's length`, `Days to play, ${LIMITS.minDays} to ${fmtNumber(LIMITS.maxDays)}. Shortened if the data ends sooner.`],
              [c("blind"), "false", "Hide the pair, the dates and the price level until the end."],
              [c("seed"), "none", "A whole number that makes a random pair and start repeatable."],
              [c("leverage"), String(DEFAULT_LEVERAGE), `Maximum leverage: ${LEVERAGE_OPTIONS.join(", ")}.`],
              [c("spreadPips"), "the pair's usual spread", "Assumed spread in pips, 0 to 500. Listed for each pair by GET /api/v1."],
              [c("history"), String(LIMITS.defaultHistory), `Days of rates before day 0 in the first response, 0 to ${fmtNumber(LIMITS.maxHistory)}; fewer if the data starts later.`],
            ]}
          />

          <h3 className="mt-8 text-[1.2rem] font-semibold">Taking a step</h3>
          <Table
            caption="Fields for POST /api/v1/sessions/step"
            head={["Field", "Default", "Meaning"]}
            rows={[
              [c("token"), "required", "The token from the previous response, unchanged."],
              [c("action"), c('{"type": "hold"}'), "What to do on the current day, below."],
              [c("days"), "1", `Days to move forward after the action, 0 to ${fmtNumber(LIMITS.maxStepDays)}. With 0 the agent acts and stays on the same day.`],
            ]}
          />
          <Table
            caption="Actions"
            head={["Action", "Fields", "Effect"]}
            rows={[
              [c("hold"), "", "Nothing today."],
              [
                <>
                  {c("buy")}, {c("sell")}
                </>,
                <>
                  {c("riskPct")} 0.1 to 100; {c("stopPips")} 1 to 10,000, or {c("stopPct")} above 0 and up to 50; {c("targetR")} 0.1
                  to 20, or null
                </>,
                "Opens a position at the day's ask (buy) or bid (sell). Units are the money at risk divided by the stop distance's value per unit, rounded down to micro lots. One position at a time.",
              ],
              [c("close"), "", "Closes the open position at the day's rate."],
              [c("end"), "", "Closes any position and ends the session. The response holds the report."],
            ]}
          />

          <h3 className="mt-8 text-[1.2rem] font-semibold">The response</h3>
          <Table
            caption="Response fields"
            head={["Field", "What it holds"]}
            rows={[
              [c("token"), "The session so far, encrypted. Send it with the next step."],
              [c("session"), "The setup: pair, scenario, length, start date, leverage, spread and pip size. In blind mode the pair, dates, spread and pip size are null."],
              [c("observation.day"), "The current day, counted from day 0, with daysLeft and the date (null in blind mode)."],
              [c("observation.price"), "The day's mid rate, and the bid and ask after the spread."],
              [c("observation.rates"), "Mid rates revealed since the previous response. The first response holds the history and day 0."],
              [c("observation.account"), "Balance, equity, the open position's result and the margin in use, in US dollars."],
              [c("observation.position"), "The open position or null: side, units, lots, entry, stop and target prices, the loss at the stop, margin, and the open result in dollars and in R."],
              [c("events"), "What happened since the last response: opened, closed (by stop, target, closeout, end or manual, with the price, result and R), ended."],
              [c("done"), "True once the session has ended."],
              [c("report"), "At the end: result, return, the pair's own change, trades, win rate, expectancy, profit factor, largest drawdown, every trade, and the real pair and dates."],
              [c("runUrl"), "At the end: the address of a page that shows the run."],
            ]}
          />

          <h3 className="mt-8 text-[1.2rem] font-semibold">Errors and limits</h3>
          <div className="prose max-w-3xl">
            <p>
              An error is a JSON body with {c("error.code")} and {c("error.message")}. Over MCP the same object comes back as
              a tool error. A refused request changes nothing.
            </p>
          </div>
          <Table
            caption="Errors"
            head={["Status", "Code", "When"]}
            rows={[
              ["400", <>{c("bad_json")}, {c("bad_request")}</>, "The body is not JSON, or a field is missing, unknown or out of range."],
              ["400", <>{c("unknown_pair")}, {c("unknown_scenario")}, {c("start_out_of_range")}</>, `The pair or scenario does not exist, or fewer than ${LIMITS.minDays} days of data follow the start.`],
              ["400", c("invalid_token"), "The token was changed or cut short, or was made by another server."],
              ["409", c("session_ended"), "An order or a close after the session ended. A hold returns the report again."],
              [
                "422",
                <>
                  {c("order_risk")}, {c("order_stop")}, {c("order_too-small")}, {c("order_margin")}, {c("order_position")},{" "}
                  {c("order_last-day")}, {c("no_position")}, {c("trade_limit")}
                </>,
                "The order cannot be placed: risk or stop out of range, a position under one micro lot, not enough margin, a position already open, the last day, nothing to close, or too many trades.",
              ],
              ["413", c("too_large"), "A request body over 32 KB."],
            ]}
          />
          <div className="prose mt-5 max-w-3xl">
            <p>
              A session lasts {LIMITS.minDays} to {fmtNumber(LIMITS.maxDays)} days and can open up to {LIMITS.maxTrades}{" "}
              positions.
            </p>
          </div>
        </Section>

        <Section id="results" kicker="07" heading="What a result means">
          <div className="prose max-w-3xl">
            <p>
              A replay can show that an agent follows its own rules, sizes positions as intended, and copes with sudden moves
              like the one above. It cannot show that the agent will make money.
            </p>
            <ul>
              <li>
                <strong>One session is one sample.</strong> Before reading anything into a result, run the agent on many
                starts and pairs; a {c("seed")} makes the set repeatable.
              </li>
              <li>
                <strong>The rules are simpler than a market.</strong> One reference rate a day, an assumed spread, no
                financing costs for positions held overnight, and no slippage beyond the daily rate. Reference rates are
                published for information, not prices anyone could trade at.
              </li>
              <li>
                <strong>The past can be learnt by heart.</strong> An agent tuned until it does well on these sessions may have
                learnt this history rather than anything that carries forward. Keep some sessions aside that the agent never
                sees while it is being built.
              </li>
            </ul>
            <p>The US Securities and Exchange Commission&rsquo;s bulletin on forex trading says of automated systems:</p>
            <blockquote>
              &ldquo;The use of any such system requires specialized knowledge and comes with its own risks, including a
              misunderstanding of the system parameters, incorrect data that can lead to unintended trades, and the ability to
              trade at speeds greater than what can be monitored manually and checked.&rdquo;{" "}
              <Ext href={SEC_BULLETIN}>SEC, 2011</Ext>
            </blockquote>
            <p>
              Trading with real money is a different matter: regulators&rsquo; figures show that{" "}
              <Link href="/guides/how-many-forex-traders-lose-money">most retail accounts lose money</Link>. Nothing on this
              site is investment advice, and it does not link to brokers.
            </p>
          </div>
        </Section>

        <Section id="fair-use" kicker="08" heading="Privacy and fair use">
          <div className="prose max-w-3xl">
            <p>
              The server keeps no record of sessions. Each response is worked out from the token it receives, and then
              forgotten. Like every request to the site, API calls pass through Vercel&rsquo;s servers, which process technical
              data about each request, including the IP address; the <Link href="/privacy">privacy policy</Link> explains
              this. Requests have no field for
              anything personal.
            </p>
            <p>
              There is no key and no fixed quota. Please run sessions one after another rather than many at once: traffic
              that slows the site down for others may be limited or blocked. The address carries a version, {c("v1")}, and a
              change that would break clients will come under a new one. Tokens and run links depend on the server&rsquo;s
              key; if it ever has to change, older ones stop working.
            </p>
          </div>
        </Section>

        <Section id="questions" kicker="09" heading="Questions">
          <Faq items={faq} />
        </Section>

        <Sources items={sources} />
      </article>
    </Container>
  );
}
