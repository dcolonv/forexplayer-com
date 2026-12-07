import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { EquityCurve } from "@/components/player/EquityCurve";
import { RateChart, type ChartMarker } from "@/components/player/RateChart";
import { Container, PageIntro } from "@/components/ui";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { openRun } from "@/lib/agent/run";
import { LENGTH_OPTIONS, summarize, type EndReason, type Trade } from "@/lib/engine";
import { fmtDate, fmtDateShort, fmtLots, fmtMoney, fmtNumber, fmtPct, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { dateAt, offsetToIso } from "@/lib/series";

// One finished agent session, read from the token in the address. Each address is
// unique, so the page is kept out of search results.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Agent run report",
    description: "The report of a finished agent session on Forex Player: the trades, the result and the chart of the days it traded.",
    path: "/agents/run",
  }),
  robots: { index: false, follow: true },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Test an agent", path: "/agents" },
  { name: "Run report", path: "/agents/run" },
];

const endedBy: Record<EndReason, string> = {
  length: "Ran its full length",
  manual: "Ended by the agent",
  data: "Reached the end of the data",
  wiped: "Account wiped out",
};

const closedBy: Record<Trade["reason"], string> = {
  manual: "Agent",
  stop: "Stop",
  target: "Target",
  closeout: "Margin close-out",
  end: "Session end",
};

/** Days of rates shown on the chart before the agent's first day. */
const LEAD_IN = 20;

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PageIntro crumbs={crumbs} eyebrow="Agent run" title={title} />
      <div className="prose">
        {children}
        <p>
          <Link href="/agents">How to test an agent on Forex Player</Link>
        </p>
      </div>
    </>
  );
}

function Stat({ name, value, hint }: { name: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-rule bg-[#fbf9f4] px-4 py-3">
      <dt className="wide text-[0.66rem] font-semibold text-muted">{name}</dt>
      <dd className="mt-0.5 font-mono text-[1.15rem] font-semibold tnum">{value}</dd>
      {hint ? <dd className="text-[0.8rem] leading-snug text-muted">{hint}</dd> : null}
    </div>
  );
}

async function RunView({ searchParams }: Pick<PageProps<"/agents/run">, "searchParams">) {
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  if (!token)
    return (
      <Notice title="No run in this address">
        <p>A run report opens from the link an agent session returns when it ends, in the field runUrl.</p>
      </Notice>
    );

  let opened: ReturnType<typeof openRun>;
  try {
    opened = openRun(token);
  } catch {
    return (
      <Notice title="This run link cannot be read">
        <p>
          The link may have been cut short when it was copied, or the session was run on a different server from this one.
          Run links stay valid while the server&rsquo;s key does not change.
        </p>
      </Notice>
    );
  }

  const { session, ctx } = opened;
  if (!session.ended)
    return (
      <Notice title="This session has not finished">
        <p>The report appears once the session ends. Until then the agent can keep trading with the same token.</p>
      </Notice>
    );

  const { pair, series, setup } = ctx;
  const s = summarize(session, series);
  const from = dateAt(series, session.startIndex);
  const to = dateAt(series, session.index);
  const scenario = setup.scenario ? scenarios[setup.scenario - 1] : null;

  const chartFrom = Math.max(0, session.startIndex - LEAD_IN);
  const markers: ChartMarker[] = [];
  for (const trade of session.trades) {
    markers.push({ i: trade.entryIndex - chartFrom, rate: series.rates[trade.entryIndex], kind: trade.direction === 1 ? "buy" : "sell" });
    markers.push({ i: trade.exitIndex - chartFrom, rate: series.rates[trade.exitIndex], kind: "exit" });
  }
  const rates = series.rates.slice(chartFrom, session.index + 1);
  const dates = series.offsets.slice(chartFrom, session.index + 1).map(offsetToIso);
  const replayDays = (LENGTH_OPTIONS as readonly number[]).includes(setup.days) ? `&days=${setup.days}` : "";
  const dash = "—";

  return (
    <>
      <PageIntro
        crumbs={crumbs}
        eyebrow={setup.blind ? "Agent run · blind" : "Agent run"}
        title={`${fmtPct(s.returnPct)} on ${pair.label}, ${fmtDateShort(from)} to ${fmtDateShort(to)}`}
        lead={
          <>
            An agent traded {fmtNumber(s.days)} days of {pair.label} through the Forex Player API
            {setup.blind ? ", without seeing the pair, the dates or the price level until the end" : ""}. It started with{" "}
            {fmtMoney(session.startBalance, "USD", 0)} and finished with {fmtMoney(s.finalEquity)}. Over the same days the pair
            itself moved {fmtPct(s.pairChangePct)}.
          </>
        }
      />

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <Stat name="Result" value={fmtSignedMoney(s.totalPnl)} hint={endedBy[session.ended]} />
        <Stat name="Trades" value={String(s.trades)} hint={s.trades ? `${s.wins} won, ${s.losses} lost` : "None taken"} />
        <Stat name="Win rate" value={s.winRate === null ? dash : fmtPct(s.winRate, 0, false)} />
        <Stat name="Expectancy" value={s.expectancyR === null ? dash : fmtR(s.expectancyR)} hint="Average result per trade, in units of risk" />
        <Stat
          name="Profit factor"
          value={s.profitFactor === null ? dash : Number.isFinite(s.profitFactor) ? s.profitFactor.toFixed(2) : "No losses"}
          hint="Money won divided by money lost"
        />
        <Stat name="Largest drawdown" value={fmtPct(-s.maxDrawdownPct, 1)} hint="Deepest fall from a peak in equity" />
        <Stat name="Longest losing run" value={`${s.longestLosingStreak} ${s.longestLosingStreak === 1 ? "trade" : "trades"}`} />
        <Stat name="Time in the market" value={fmtPct(s.exposurePct, 0, false)} hint={`Leverage up to ${setup.leverage}:1, spread ${setup.spread / 10} pips`} />
      </dl>

      {session.ended === "wiped" ? (
        <p className="mt-4 max-w-3xl rounded-lg border border-down-ink/40 bg-down/10 px-4 py-3 text-[0.95rem]">
          The last loss was larger than the account.
          {session.shortfall > 0.005 ? ` The balance was set to zero and ${fmtMoney(session.shortfall)} was written off.` : ""}{" "}
          <Link href="/guides/leverage-and-margin" className="underline">
            Leverage and margin explained
          </Link>
          .
        </p>
      ) : null}

      <section aria-labelledby="run-chart" className="on-deck mt-8 rounded-2xl bg-deck p-3 text-deck-text sm:p-5">
        <h2 id="run-chart" className="wide text-[0.72rem] font-bold text-amber">
          {pair.label}, the days traded
        </h2>
        <p className="mt-1 text-[0.85rem] text-deck-muted">
          From {fmtDate(dateAt(series, chartFrom))}, {session.startIndex - chartFrom} days before the agent&rsquo;s first day.
          Markers show each entry and exit.
        </p>
        <div className="mt-3">
          <RateChart pairLabel={pair.label} decimals={pair.decimals} rates={rates} dates={dates} slots={rates.length} markers={markers} />
        </div>
        <div className="mt-4">
          <EquityCurve equity={session.equity} start={session.startBalance} />
        </div>
      </section>

      {session.trades.length > 0 ? (
        <section aria-labelledby="run-trades" className="mt-10">
          <h2 id="run-trades" className="display text-[1.5rem] font-bold">
            Every trade
          </h2>
          <div className="table-wrap mt-4">
            <table>
              <caption className="sr-only">Trades in this run</caption>
              <thead>
                <tr>
                  <th scope="col" className="num">#</th>
                  <th scope="col">Side</th>
                  <th scope="col" className="num">Lots</th>
                  <th scope="col" className="num">In</th>
                  <th scope="col" className="num">Out</th>
                  <th scope="col" className="num">Days</th>
                  <th scope="col">Closed by</th>
                  <th scope="col" className="num">Result</th>
                  <th scope="col" className="num">R</th>
                </tr>
              </thead>
              <tbody>
                {session.trades.map((t, i) => (
                  <tr key={`${t.entryIndex}-${i}`}>
                    <td className="num">{i + 1}</td>
                    <td>{t.direction === 1 ? "Long" : "Short"}</td>
                    <td className="num">{fmtLots(t.units)}</td>
                    <td className="num">
                      {fmtRate(t.entryPrice, pair.decimals)}
                      <span className="block text-[0.78rem] text-muted">{fmtDateShort(dateAt(series, t.entryIndex))}</span>
                    </td>
                    <td className="num">
                      {fmtRate(t.exitPrice, pair.decimals)}
                      <span className="block text-[0.78rem] text-muted">{fmtDateShort(dateAt(series, t.exitIndex))}</span>
                    </td>
                    <td className="num">{t.exitIndex - t.entryIndex}</td>
                    <td>{closedBy[t.reason]}</td>
                    <td className={`num ${t.pnl > 0 ? "text-up-ink" : "text-down-ink"}`}>{fmtSignedMoney(t.pnl)}</td>
                    <td className={`num ${t.pnl > 0 ? "text-up-ink" : "text-down-ink"}`}>{fmtR(t.r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <div className="prose mt-10">
        <p>
          <Link href={`/?pair=${pair.id}&from=${from}${replayDays}`}>Replay these days in the Player yourself</Link>
          {scenario ? (
            <>
              , or read <Link href={scenarioPath(scenario)}>what happened in {scenario.short.toLowerCase()}</Link>
            </>
          ) : null}
          .
        </p>
        <p className="text-[0.92rem] text-muted">
          A run on past daily rates is one sample under simplified rules: one rate a day, an assumed spread, no financing
          costs. It says nothing about how the agent would do with real money, and regulators&rsquo; figures show that{" "}
          <Link href="/guides/how-many-forex-traders-lose-money">most retail accounts lose</Link>.{" "}
          <Link href="/agents">Test your own agent</Link>.
        </p>
      </div>
    </>
  );
}

export default function AgentRunPage(props: PageProps<"/agents/run">) {
  return (
    <Container>
      <Suspense fallback={<p className="py-16 text-muted">Reading the run…</p>}>
        <RunView searchParams={props.searchParams} />
      </Suspense>
    </Container>
  );
}
