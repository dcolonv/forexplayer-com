import Link from "next/link";
import { afterLosingStreak, recoveryGain } from "@/lib/calc";
import { advance, maxDrawdownPct, newSession, openPosition, START_BALANCE } from "@/lib/engine";
import { indexOf, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtPct, fmtR } from "@/lib/format";
import { getSeries } from "@/lib/rates.server";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or by the site's own functions.
const pct = (value: number, decimals = 2) => fmtPct(value, decimals, false);

const losses = [5, 10, 20, 25, 30, 40, 50, 60, 75, 90];
const gainFor = (lossPct: number) => recoveryGain(lossPct / 100) * 100;

// Six invented daily equity figures, used only to show how a drawdown is measured.
const curve = [10_000, 10_400, 9_880, 10_100, 9_620, 10_250];
const curvePeak = Math.max(...curve);
const curveLow = Math.min(...curve.slice(curve.indexOf(curvePeak)));
const curveDrawdown = maxDrawdownPct(curve);
const curveLowFromStart = (1 - curveLow / curve[0]) * 100;

const streaks = [5, 10, 15, 20];
const risks = [1, 2, 5, 10];
const drawdownAfter = (riskPct: number, n: number) => (1 - afterLosingStreak(riskPct, n)) * 100;
const recoverAfter = (riskPct: number, n: number) => gainFor(drawdownAfter(riskPct, n));

/**
 * Chance of at least one run of `run` losses in a row somewhere in `trades` independent
 * trades, each lost with probability `lossRate`. Exact, by stepping through the trades
 * and tracking the length of the current run.
 */
function chanceOfRun(trades: number, run: number, lossRate: number): number {
  let state = new Array<number>(run).fill(0);
  state[0] = 1;
  let reached = 0;
  for (let t = 0; t < trades; t++) {
    const next = new Array<number>(run).fill(0);
    for (let length = 0; length < run; length++) {
      next[0] += state[length] * (1 - lossRate);
      if (length + 1 === run) reached += state[length] * lossRate;
      else next[length + 1] += state[length] * lossRate;
    }
    state = next;
  }
  return reached;
}
const sampleTrades = 100;
const runWinRates = [40, 50, 60];
const runLengths = [5, 7, 10];
const runChance = (winRatePct: number, run: number) => chanceOfRun(sampleTrades, run, 1 - winRatePct / 100) * 100;

// The Player's own rules applied to EUR/CHF on 14 January 2015: 1% at risk, a stop 100 pips away.
const francSeries = getSeries("EURCHF");
const francSettings = { leverage: 30, spreadPips: 2, pip: 0.0001 };
const francOpened = openPosition(newSession(francSeries, indexOf("EURCHF", "2015-01-14"), 250), francSeries, francSettings, {
  direction: 1,
  riskPct: 1,
  stopPips: 100,
  targetR: 2,
});
if (francOpened.error) throw new Error("The EUR/CHF example did not open");
const francTrade = advance(francOpened.session, francSeries, francSettings).trades[0];
const francShare = (Math.abs(francTrade.pnl) / START_BALANCE) * 100;

const ecbRates = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";

export const guide: Guide = {
  slug: "drawdown-and-recovery",
  title: "Drawdown and recovery: why a 50% loss needs a 100% gain",
  description:
    "The gain needed to recover a loss is loss ÷ (1 − loss): 11.11% after a 10% loss, 100% after 50%. The recovery table, how drawdown is measured, and losing runs.",
  summary: "The recovery table from a 5% loss to a 90% loss, how the Player measures drawdown, and how fast a losing run adds up at different risk per trade.",
  topic: "risk",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      The gain needed to recover a loss is loss ÷ (1 − loss). A {pct(10, 0)} loss needs a gain of {pct(gainFor(10))}, a{" "}
      {pct(50, 0)} loss needs {pct(gainFor(50), 0)}, and a {pct(90, 0)} loss needs {pct(gainFor(90), 0)}. The gain has to
      be earned on a smaller account than the one that took the loss, so the two are never equal.
    </>
  ),
  keyPoints: [
    <>Gain needed to recover = loss ÷ (1 − loss), with both as fractions of the account.</>,
    <>
      A {pct(20, 0)} loss needs {pct(gainFor(20), 0)} to recover, a {pct(50, 0)} loss needs {pct(gainFor(50), 0)}, and a{" "}
      {pct(75, 0)} loss needs {pct(gainFor(75), 0)}.
    </>,
    <>
      A drawdown is the fall from a peak in equity to a later low, as a percentage of the peak. The largest one in a
      session is its maximum drawdown.
    </>,
    <>
      Ten losses in a row cost {pct(drawdownAfter(1, 10))} of the account at 1% risk per trade and{" "}
      {pct(drawdownAfter(10, 10))} at 10% risk per trade.
    </>,
    <>
      With a 50% win rate and independent trades, the chance of at least one run of five losses somewhere in{" "}
      {sampleTrades} trades is {pct(runChance(50, 5), 1)}.
    </>,
  ],
  sections: [
    {
      id: "recovery",
      title: "How much gain does it take to recover a loss?",
      body: (
        <>
          <p>
            Lose half of {fmtMoney(START_BALANCE, "USD", 0)} and {fmtMoney(START_BALANCE * 0.5, "USD", 0)} is left. A 50%
            gain on what is left brings back only {fmtMoney(START_BALANCE * 0.5 * 0.5, "USD", 0)}. Getting back to the
            start takes {fmtMoney(START_BALANCE * 0.5, "USD", 0)}, which is {pct(gainFor(50), 0)} of the smaller account.
          </p>
          <p className="formula">gain needed = loss ÷ (1 − loss)</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Gain needed to recover a loss, by size of loss</caption>
              <thead>
                <tr>
                  <th scope="col">Loss</th>
                  <th scope="col" className="num">Left of {fmtMoney(START_BALANCE, "USD", 0)}</th>
                  <th scope="col" className="num">Gain needed to get back</th>
                </tr>
              </thead>
              <tbody>
                {losses.map((loss) => (
                  <tr key={loss}>
                    <th scope="row">{pct(loss, 0)}</th>
                    <td className="num">{fmtMoney(START_BALANCE * (1 - loss / 100), "USD", 0)}</td>
                    <td className="num">{pct(gainFor(loss))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Small losses are nearly symmetrical: {pct(5, 0)} down needs {pct(gainFor(5))} up. The gap opens quickly after
            that. Between a {pct(20, 0)} loss and a {pct(50, 0)} loss the gain needed goes from {pct(gainFor(20), 0)} to{" "}
            {pct(gainFor(50), 0)}, and at {pct(90, 0)} the account has to be multiplied by ten.
          </p>
        </>
      ),
    },
    {
      id: "what-is-drawdown",
      title: "What is a drawdown, and how is it measured?",
      body: (
        <>
          <p>
            A drawdown is a fall in the value of an account from a peak to a later low, written as a percentage of the
            peak. The maximum drawdown of a period is the deepest of those falls.
          </p>
          <p>
            The Player measures it on equity, which is the balance plus or minus the result of any open trade, taken
            once for each day of the session. It keeps track of the highest equity so far, compares each day with it,
            and reports the largest gap as &ldquo;Largest drawdown&rdquo;, described there as the deepest fall from a
            peak in equity.
          </p>
          <p>Six invented daily figures show how that works:</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">An invented equity curve with its peak so far and drawdown on each day</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col" className="num">Equity</th>
                  <th scope="col" className="num">Highest so far</th>
                  <th scope="col" className="num">Below the peak</th>
                </tr>
              </thead>
              <tbody>
                {curve.map((value, day) => {
                  const peak = Math.max(...curve.slice(0, day + 1));
                  return (
                    <tr key={day}>
                      <th scope="row">{day}</th>
                      <td className="num">{fmtMoney(value, "USD", 0)}</td>
                      <td className="num">{fmtMoney(peak, "USD", 0)}</td>
                      <td className="num">{pct(((peak - value) / peak) * 100)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            The maximum drawdown here is {pct(curveDrawdown)}: from the peak of {fmtMoney(curvePeak, "USD", 0)} to the low
            of {fmtMoney(curveLow, "USD", 0)}. It is measured from the peak, not from the starting balance, so it is
            larger than the {pct(curveLowFromStart)} the account was below its start on that day. It also counts open
            trades. A position that goes a long way against you and then comes back leaves a drawdown in the report even
            if it closes at a profit.
          </p>
        </>
      ),
    },
    {
      id: "losing-runs",
      title: "How fast does a losing run add up?",
      body: (
        <>
          <p>
            That depends on the share of the account risked on each trade. The table gives the drawdown after a run of
            losses, assuming every loss is exactly the planned amount and each is taken from what the last one left.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Drawdown after a run of losses, by risk per trade</caption>
              <thead>
                <tr>
                  <th scope="col">Losses in a row</th>
                  {risks.map((risk) => (
                    <th key={risk} scope="col" className="num">
                      {risk}% per trade
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {streaks.map((n) => (
                  <tr key={n}>
                    <th scope="row">{n}</th>
                    {risks.map((risk) => (
                      <td key={risk} className="num">
                        {pct(drawdownAfter(risk, n))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Put the two tables together. Ten losses in a row at 2% per trade are a drawdown of {pct(drawdownAfter(2, 10))},
            which needs a gain of {pct(recoverAfter(2, 10))} to recover. The same ten losses at 10% per trade are a
            drawdown of {pct(drawdownAfter(10, 10))}, which needs {pct(recoverAfter(10, 10))}.
          </p>
        </>
      ),
    },
    {
      id: "how-likely",
      title: "How likely is a losing run?",
      body: (
        <>
          <p>
            More likely than the chance of any single run suggests. Assume trades that are independent of each other and a win rate that does not
            change. The chance that the next five trades all lose at a 50% win rate is {pct(0.5 ** 5 * 100, 1)}. The
            chance that a run of five losses turns up somewhere in {sampleTrades} trades is far higher, because there
            are many places for it to start.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">
                Chance of at least one losing run of a given length in {sampleTrades} independent trades, by win rate
              </caption>
              <thead>
                <tr>
                  <th scope="col">Win rate</th>
                  {runLengths.map((run) => (
                    <th key={run} scope="col" className="num">
                      {run} losses in a row
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runWinRates.map((winRate) => (
                  <tr key={winRate}>
                    <th scope="row">{winRate}%</th>
                    {runLengths.map((run) => (
                      <td key={run} className="num">
                        {pct(runChance(winRate, run), 1)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The table is exact arithmetic under those two assumptions and nothing more. Real trades are not independent
            coin tosses: the same market move can stop out several trades in a row. Read it as a picture of how ordinary a
            losing run is, not as a prediction for any strategy.
          </p>
        </>
      ),
    },
    {
      id: "risk-per-trade",
      title: "What does this mean for the risk on each trade?",
      body: (
        <>
          <p>
            The three tables connect. Risk per trade and the length of a losing run set the drawdown, and the drawdown
            sets the gain needed to recover. Of the three, risk per trade is the one a trader chooses in advance. The
            arithmetic does not say which figure is right for anyone. It shows what each choice costs when the run
            comes: {pct(drawdownAfter(1, 10))} at 1% after ten losses, {pct(drawdownAfter(5, 10))} at 5%.{" "}
            <Link href="/guides/position-sizing-one-percent-rule">The 1% rule worked out</Link> turns a chosen
            percentage into a number of units, and the{" "}
            <Link href="/calculators/position-size">position size calculator</Link> does the sum.
          </p>
          <p>
            A drawdown does not need a run. One trade that is filled far beyond its stop can do the same work. In the
            Player, a long position in EUR/CHF opened on {fmtDate("2015-01-14")} at {rateText("EURCHF", "2015-01-14")},
            sized to lose 1% with a stop 100 pips away, closes at the next day&rsquo;s rate of{" "}
            {rateText("EURCHF", "2015-01-15")} for {fmtR(francTrade.r)}: {pct(francShare)} of the account in one step,
            which needs {pct(gainFor(francShare))} to recover. It is in the{" "}
            <Link href="/scenarios/swiss-franc-2015">Swiss franc scenario</Link>.
          </p>
          <p>
            How win rate and the size of wins decide whether an account recovers at all is covered in{" "}
            <Link href="/guides/risk-reward-and-win-rate">risk-reward and win rate</Link>. Regulators&rsquo; figures show
            that most retail accounts lose money, and they are set out in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
        </>
      ),
    },
    {
      id: "in-the-player",
      title: "Where does the Player show drawdown?",
      body: (
        <>
          <p>
            In the report at the end of every session, next to the longest losing run and an equity curve drawn day by
            day. Replay the same period twice with a different risk percentage on the order ticket and compare the two
            figures: the entries and exits can be the same and the drawdown will differ.{" "}
            <Link href="/guides/reading-your-session-report">How to read a session report</Link> explains the other
            numbers beside it.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "How much do I need to gain to recover a 50% loss?",
      answer: `${pct(gainFor(50), 0)}. Half the account is gone, so the half that is left has to double. The general formula is loss ÷ (1 − loss): a 10% loss needs ${pct(gainFor(10))} and a 20% loss needs ${pct(gainFor(20), 0)}.`,
    },
    {
      question: "What is maximum drawdown?",
      answer:
        "The deepest fall in an account's value from a peak to a later low, as a percentage of the peak. The Player measures it on daily equity, including open trades, and shows it in the session report as the largest drawdown.",
    },
    {
      question: "How much is lost after 10 losing trades in a row?",
      answer: `If each loss is a fixed percentage of what is left: ${pct(drawdownAfter(1, 10))} at 1% per trade, ${pct(drawdownAfter(2, 10))} at 2%, ${pct(drawdownAfter(5, 10))} at 5% and ${pct(drawdownAfter(10, 10))} at 10%.`,
    },
    {
      question: "Why is recovering a loss harder than making it?",
      answer:
        "Because the loss is a percentage of the larger account and the recovery is a percentage of the smaller one that is left. The same amount of money is a bigger share of a smaller base.",
    },
  ],
  sources: [
    { label: "European Central Bank: euro foreign exchange reference rates (the EUR/CHF rates quoted)", url: ecbRates },
  ],
  related: [
    { href: "/calculators/position-size", label: "Position size calculator" },
    { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out: sizing a position" },
    { href: "/guides/risk-reward-and-win-rate", label: "Risk-reward and win rate: the breakeven table" },
    { href: "/guides/reading-your-session-report", label: "How to read a replay session report" },
  ],
};
