import Link from "next/link";
import { pairById } from "@/data/pairs";
import { breakevenWinRate } from "@/lib/calc";
import {
  advance,
  DEFAULT_LENGTH,
  DEFAULT_LEVERAGE,
  endSession,
  newSession,
  openPosition,
  START_BALANCE,
  summarize,
  type Session,
  type Trade,
} from "@/lib/engine";
import { indexOf, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtR, fmtSignedMoney } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { dateAt } from "@/lib/series";
import type { Guide } from "./types";

// Every figure below is computed here by the Player's own engine and summary function.

// 1. A real trade from the data: USD/JPY short from 11 July 2024, 1% risk, 200-pip stop, 2R target.
const yen = pairById("USDJPY")!;
const yenSeries = getSeries(yen.id);
const yenSettings = { leverage: DEFAULT_LEVERAGE, spreadPips: yen.spread, pip: yen.pip };
const yenStart = indexOf("USDJPY", "2024-07-11");
const yenOpened = openPosition(newSession(yenSeries, yenStart, DEFAULT_LENGTH), yenSeries, yenSettings, {
  direction: -1,
  riskPct: 1,
  stopPips: 200,
  targetR: 2,
});
if (yenOpened.error) throw new Error(yenOpened.error);
let yenSession = yenOpened.session;
while (yenSession.position && !yenSession.ended) yenSession = advance(yenSession, yenSeries, yenSettings);
yenSession = endSession(yenSession, yenSeries, yenSettings, "manual");
const yenTrade = yenSession.trades[0];
if (!yenTrade || yenTrade.reason !== "target") throw new Error("The USD/JPY example no longer closes at its target");
const yenSummary = summarize(yenSession, yenSeries);
const yenExit = dateAt(yenSeries, yenTrade.exitIndex);

// 2. A real trade that lost far more than planned: EUR/CHF long from 14 January 2015, 1% risk, 100-pip stop.
const franc = pairById("EURCHF")!;
const francSeries = getSeries(franc.id);
const francSettings = { leverage: DEFAULT_LEVERAGE, spreadPips: franc.spread, pip: franc.pip };
const francOpened = openPosition(newSession(francSeries, indexOf("EURCHF", "2015-01-14"), DEFAULT_LENGTH), francSeries, francSettings, {
  direction: 1,
  riskPct: 1,
  stopPips: 100,
  targetR: null,
});
if (francOpened.error) throw new Error(francOpened.error);
const francTrade = advance(francOpened.session, francSeries, francSettings).trades[0];
if (!francTrade || francTrade.reason !== "stop") throw new Error("The EUR/CHF example no longer closes at its stop");

// 3. A list of results chosen to show the sums, run through the same summary function as a real session.
const sampleR = [-1, 2, -1, -1, 1.5, -1, -1];
const sampleRisk = 100;
const sampleEquity = sampleR.reduce<number[]>((curve, r) => [...curve, curve[curve.length - 1] + r * sampleRisk], [START_BALANCE]);
const sampleTrades: Trade[] = sampleR.map((r, i) => ({
  direction: 1,
  units: 0,
  entryIndex: yenStart + i,
  exitIndex: yenStart + i + 1,
  entryPrice: 0,
  exitPrice: 0,
  pnl: r * sampleRisk,
  r,
  riskUsd: sampleRisk,
  reason: r > 0 ? "target" : "stop",
}));
const sampleSession: Session = {
  startIndex: yenStart,
  endIndex: yenStart + sampleR.length,
  index: yenStart + sampleR.length,
  startBalance: START_BALANCE,
  balance: sampleEquity[sampleEquity.length - 1],
  position: null,
  trades: sampleTrades,
  equity: sampleEquity,
  exposureDays: sampleR.length,
  ended: "manual",
  shortfall: 0,
};
const sample = summarize(sampleSession, yenSeries);
const sampleWon = sampleTrades.filter((t) => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
const sampleLost = -sampleTrades.filter((t) => t.pnl <= 0).reduce((sum, t) => sum + t.pnl, 0);
const sampleRatio = sample.avgWinR! / Math.abs(sample.avgLossR!);
const sampleBreakeven = breakevenWinRate(sampleRatio) * 100;
const samplePeak = Math.max(...sampleEquity);
const sampleLow = Math.min(...sampleEquity.slice(sampleEquity.indexOf(samplePeak)));

// The chance that a given run of trades all lose, at a fixed win rate.
const runLength = 5;
const runWinRate = 40;
const runChance = (1 - runWinRate / 100) ** runLength * 100;

export const guide: Guide = {
  slug: "reading-your-session-report",
  title: "How to read a replay session report",
  description:
    "What each figure in a replay session report means: R multiples, expectancy, win rate, profit factor, drawdown and time in the market, with the sums shown.",
  summary: "Every figure in the Player's report, how it is worked out, and what it does and does not tell you: R, expectancy, profit factor, drawdown and the rest.",
  topic: "practice",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      R is the result of a trade divided by what it was set to lose at its stop, so a trade that loses exactly its planned
      risk is −1R. Expectancy is the average R of all the trades in the session, and profit factor is the money won
      divided by the money lost. Read those before the return: the return of one session is mostly the luck of the
      period, while expectancy and drawdown describe how you traded it.
    </>
  ),
  keyPoints: [
    <>R is a trade&rsquo;s result divided by its planned risk in dollars. A full loss at the stop is −1R; a win twice the size of the risk is +2R.</>,
    <>Expectancy is the mean R of all trades. Above zero, the session&rsquo;s trades made money on average for each unit risked.</>,
    <>Profit factor is dollars won divided by dollars lost. Above 1, more was won than lost.</>,
    <>Largest drawdown is the deepest fall in equity from an earlier peak, as a percentage of that peak.</>,
    <>
      A handful of trades proves little. At a win rate of {runWinRate}%, the chance that {runLength} trades in a row all
      lose is {fmtPct(runChance, 1, false)}.
    </>,
  ],
  sections: [
    {
      id: "headline",
      title: "What does the headline say?",
      body: (
        <>
          <p>
            The report opens with the return and the number of days played, then one sentence about the pair. The return
            is the final equity divided by the starting balance, minus one. The sentence gives the pair&rsquo;s own change
            over the same days: the rate on the last day divided by the rate on the first, minus one.
          </p>
          <p>
            Put the two side by side. A session of buying in a period when the pair rose a long way says less about your
            decisions than the same return in a period when the pair went nowhere.
          </p>
          <p>
            An example from the data, used through the rest of this page. On {fmtDate("2024-07-11")} USD/JPY had a
            reference rate of {rateText("USDJPY", "2024-07-11")}. A short position risking 1% with a stop 200 pips away
            and a target at 2R closed on {fmtDate(yenExit)} at{" "}
            {rateText("USDJPY", yenExit)}. Ending the session there gives a headline of{" "}
            {fmtPct(yenSummary.returnPct)} in {yenSummary.days} days, with the pair itself moving{" "}
            {fmtPct(yenSummary.pairChangePct)}.
          </p>
        </>
      ),
    },
    {
      id: "r",
      title: "What is R?",
      body: (
        <>
          <p>
            R measures a result against the risk that was planned for it. When you open a trade the Player works out
            what the position loses if it closes exactly at the stop level, and that amount in dollars is 1R for that
            trade.
          </p>
          <p className="formula">
            planned risk = units × stop distance in pips × pip size × dollar value of the quote currency{"\n"}R = result in
            dollars ÷ planned risk
          </p>
          <p>
            Working in R lets you compare trades of different sizes and on different pairs. It also separates two
            questions that the dollar result mixes together: how good the trade was, and how much you bet on it.
          </p>
          <p>Two things in the Player make R land away from round numbers.</p>
          <ul>
            <li>
              <strong>Size is rounded down to whole micro lots (1,000 units).</strong> In the USD/JPY example, 1% of{" "}
              {fmtMoney(START_BALANCE, "USD", 0)} is {fmtMoney(START_BALANCE / 100)}, but the position came to{" "}
              {fmtNumber(yenTrade.units)} units and its planned risk to {fmtMoney(yenTrade.riskUsd)}.
            </li>
            <li>
              <strong>A trade closes at the day&rsquo;s published rate, not at its stop or target.</strong> The USD/JPY
              trade had a target at 2R and closed at {fmtR(yenTrade.r)}, a result of {fmtSignedMoney(yenTrade.pnl)},
              because the rate that day was already beyond the target. It cuts the other way too: a long position in
              EUR/CHF opened on {fmtDate("2015-01-14")} with a 100-pip stop closed the next day at {fmtR(francTrade.r)},
              a result of {fmtSignedMoney(francTrade.pnl)} against a planned risk of {fmtMoney(francTrade.riskUsd)}.
            </li>
          </ul>
          <p>
            So in this report a loss can be much larger than −1R. The table of trades shows the R of each one and what
            closed it: your own hand, the stop, the target, a margin close-out, or the end of the session.
          </p>
        </>
      ),
    },
    {
      id: "expectancy",
      title: "What do win rate, expectancy and profit factor mean?",
      body: (
        <>
          <p>
            These three summarise the trades. To show the sums, take seven trades that each risked{" "}
            {fmtMoney(sampleRisk, "USD", 0)} and finished at {sampleR.map((r) => fmtR(r)).join(", ")}. The list is made up
            for the arithmetic; the figures are what the Player&rsquo;s report would print for it.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">How the report&rsquo;s trade statistics are calculated, with a worked list of seven trades</caption>
              <thead>
                <tr>
                  <th scope="col">Line in the report</th>
                  <th scope="col">How it is worked out</th>
                  <th scope="col" className="num">For the seven trades</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Trades</th>
                  <td>Closed trades. A win is a result above zero; a result of zero or less counts as a loss</td>
                  <td className="num">
                    {sample.trades}: {sample.wins} won, {sample.losses} lost
                  </td>
                </tr>
                <tr>
                  <th scope="row">Win rate</th>
                  <td>Wins ÷ trades</td>
                  <td className="num">{fmtPct(sample.winRate!, 1, false)}</td>
                </tr>
                <tr>
                  <th scope="row">Average win / loss</th>
                  <td>Mean R of the wins; mean R of the losses</td>
                  <td className="num">
                    {fmtR(sample.avgWinR!)} / {fmtR(sample.avgLossR!)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Expectancy</th>
                  <td>Mean R of all trades</td>
                  <td className="num">{fmtR(sample.expectancyR!)}</td>
                </tr>
                <tr>
                  <th scope="row">Profit factor</th>
                  <td>Dollars won ÷ dollars lost</td>
                  <td className="num">
                    {fmtMoney(sampleWon, "USD", 0)} ÷ {fmtMoney(sampleLost, "USD", 0)} = {sample.profitFactor!.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Longest losing run</th>
                  <td>Most losses in a row</td>
                  <td className="num">{sample.longestLosingStreak} trades</td>
                </tr>
                <tr>
                  <th scope="row">Largest drawdown</th>
                  <td>Deepest fall from a peak in equity, as a share of the peak</td>
                  <td className="num">{fmtPct(-sample.maxDrawdownPct, 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <strong>Expectancy</strong> is the figure to read first. It is the average result per trade in units of
            risk: {fmtR(sample.expectancyR!)} here means that each trade lost, on average,{" "}
            {fmtPct(Math.abs(sample.expectancyR!) * 100, 0, false)} of what it risked. A positive expectancy means the
            trades made money on average; a negative one means they lost it.
          </p>
          <p>
            <strong>Win rate</strong> means little alone. The wins in the list are {sampleRatio.toFixed(2)} times the
            size of the losses, and it still loses, because at that ratio the win rate needed to break even is{" "}
            {fmtPct(sampleBreakeven, 1, false)} and the list managed {fmtPct(sample.winRate!, 1, false)}. The reverse
            happens as well: a high win rate with a negative expectancy means the losses were larger than the wins.{" "}
            <Link href="/guides/risk-reward-and-win-rate">Risk-reward and win rate</Link> has the breakeven table.
          </p>
          <p>
            <strong>Profit factor</strong> asks the same question in dollars. Above 1, more was won than lost; below 1,
            less. The report prints &ldquo;No losses&rdquo; when nothing was lost and a dash when there were no trades.
            Expectancy and profit factor usually agree, but they can differ a little, because each trade&rsquo;s risk in
            dollars follows the balance at the time while R treats every trade alike.
          </p>
        </>
      ),
    },
    {
      id: "drawdown",
      title: "What do drawdown and the losing run tell you?",
      body: (
        <>
          <p>
            They describe the worst stretch, which the average hides. The Player records equity, the balance plus or
            minus any open result, on every day of the session. <strong>Largest drawdown</strong> follows the highest
            equity reached so far and reports the deepest fall below it, as a percentage of that peak. In the list above,
            equity peaked at {fmtMoney(samplePeak, "USD", 0)} and later fell to {fmtMoney(sampleLow, "USD", 0)}, a
            drawdown of {fmtPct(sample.maxDrawdownPct, 2, false)}.
          </p>
          <p>
            Because it is measured on daily equity, the drawdown includes open losses on trades that later recovered. A
            session can end in profit and still show a drawdown you would not have wanted to sit through.
          </p>
          <p>
            <strong>Longest losing run</strong> counts the most losing trades in a row. Runs are normal even when
            trading well. At a win rate of {runWinRate}%, the chance that any given {runLength} trades in a row all lose
            is {fmtPct(100 - runWinRate, 0, false)} raised to the power of {runLength}, which is{" "}
            {fmtPct(runChance, 1, false)}. What a run does to the account depends on the risk per trade, and{" "}
            <Link href="/guides/drawdown-and-recovery">drawdown and recovery</Link> shows why a deep fall is so hard to
            win back.
          </p>
        </>
      ),
    },
    {
      id: "exposure",
      title: "What is time in the market?",
      body: (
        <>
          <p>
            It is the share of the session&rsquo;s days on which a position was held into the next day&rsquo;s rate. In
            the USD/JPY example the position was open from the first day to the last, so it reads{" "}
            {fmtPct(yenSummary.exposurePct, 0, false)}.
          </p>
          <p>
            Read it next to the return. Two sessions with the same return are not the same if one held a position for a
            tenth of the days and the other for all of them: the second took far more market risk for the same result.
          </p>
        </>
      ),
    },
    {
      id: "how-much",
      title: "How much can one report tell you?",
      body: (
        <>
          <p>
            Less than it looks. A session with a few trades can be carried by one of them in either direction, and the
            report says so under the table. Three habits make the figures worth more.
          </p>
          <ol>
            <li>
              <strong>Count the trades before reading anything else.</strong> An expectancy from five trades is an
              anecdote.
            </li>
            <li>
              <strong>Compare sessions, not trades.</strong> The Player lists your last ten sessions below it
              with the expectancy and return of each. A rule that shows a positive expectancy across different pairs and
              periods has passed a harder test than one good year.
            </li>
            <li>
              <strong>Keep the risk per trade the same.</strong> If the risk changes from trade to trade, the dollar
              figures mostly reflect which trades you bet most on.
            </li>
          </ol>
          <p>
            The report also leaves things out. It comes from a simulation that fills at one published rate a day, with a
            spread that is assumed and no financing charges, as <Link href="/methodology">how the Player works</Link>{" "}
            sets out. A good report shows that a plan was followed on past rates. It does not predict results with money,
            and regulators&rsquo; figures show that most retail accounts lose:{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
          <p>
            To see a report of your own, open <Link href="/">the Player</Link>, place a few trades and press &ldquo;End
            session&rdquo;.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What does R mean in a trading report?",
      answer:
        "R is a trade's result divided by the amount it was set to lose at its stop. A loss of exactly the planned risk is −1R and a win twice that size is +2R. It lets trades of different sizes be compared.",
    },
    {
      question: "What is expectancy in trading?",
      answer: `Expectancy is the average result per trade in units of risk: the mean R of all trades. Seven trades finishing at ${sampleR.map((r) => fmtR(r)).join(", ")} have an expectancy of ${fmtR(sample.expectancyR!)}.`,
    },
    {
      question: "What is profit factor?",
      answer: `Profit factor is the money won on winning trades divided by the money lost on losing trades. Above 1 means more was won than lost. Winning ${fmtMoney(sampleWon, "USD", 0)} and losing ${fmtMoney(sampleLost, "USD", 0)} gives a profit factor of ${sample.profitFactor!.toFixed(2)}.`,
    },
    {
      question: "Why is a loss in the Player larger than −1R?",
      answer: `The Player closes a trade at the day's published rate, not at the stop level. When the rate moves past the stop between two days the loss is larger than planned: a long EUR/CHF position opened on ${fmtDate("2015-01-14")} with a 100-pip stop closed the next day at ${fmtR(francTrade.r)}.`,
    },
  ],
  sources: [
    { label: "European Central Bank: euro foreign exchange reference rates (the rates behind the two example trades)", url: dataset.sourceUrl },
  ],
  related: [
    { href: "/", label: "Run a session in the Player" },
    { href: "/guides/risk-reward-and-win-rate", label: "Risk-reward and win rate: the breakeven table" },
    { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery: why a 50% loss needs a 100% gain" },
    { href: "/guides/what-is-bar-replay", label: "What bar replay is and how to practise with it" },
  ],
};
