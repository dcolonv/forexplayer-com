import Link from "next/link";
import { Ext } from "@/components/ui";
import { SPEEDS } from "@/components/player/state";
import { pairById } from "@/data/pairs";
import { advance, DEFAULT_LENGTH, DEFAULT_LEVERAGE, newSession, openPosition } from "@/lib/engine";
import { indexOf, pipsText, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtR } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { WINDOW } from "@/lib/series";
import type { Guide } from "./types";

// Every figure below is computed here: the example trade is run through the Player's own engine.
const franc = pairById("EURCHF")!;
const francSeries = getSeries(franc.id);
const francSettings = { leverage: DEFAULT_LEVERAGE, spreadPips: franc.spread, pip: franc.pip };
const francStopPips = 100;
const francOpened = openPosition(newSession(francSeries, indexOf("EURCHF", "2015-01-14"), DEFAULT_LENGTH), francSeries, francSettings, {
  direction: 1,
  riskPct: 1,
  stopPips: francStopPips,
  targetR: null,
});
if (francOpened.error) throw new Error(francOpened.error);
const francTrade = advance(francOpened.session, francSeries, francSettings).trades[0];
if (!francTrade || francTrade.reason !== "stop") throw new Error("The EUR/CHF example no longer closes at its stop");

const speedList = `${SPEEDS.slice(0, -1).join(", ")} or ${SPEEDS[SPEEDS.length - 1]}`;

const sources = {
  tradingviewPricing: "https://www.tradingview.com/pricing/",
  mt5: "https://www.metatrader5.com/en/automated-trading/strategy-tester",
};

export const guide: Guide = {
  slug: "what-is-bar-replay",
  title: "What bar replay is and how to practise with it",
  description:
    "Bar replay hides a chart's future and reveals it one bar at a time so you can trade history as if it were live. How a useful session runs, step by step.",
  summary: "What replay is, how it differs from a backtest, the six steps of a session worth running, and the mistakes that make replay results flatter you.",
  topic: "practice",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Bar replay is a way of practising on a past chart: everything after a chosen date is hidden, then revealed one bar
      at a time, and you place pretend trades without knowing what comes next. A useful session starts from a rule you
      wrote beforehand, hides the dates, risks the same share of the account on every trade, and ends with a report you
      read before you look at the balance.
    </>
  ),
  keyPoints: [
    <>A bar is one period on a chart. In replay each step reveals one more bar; in the Player a bar is one trading day.</>,
    <>Replay is done by hand, one decision at a time. A backtest applies a fixed rule to the whole history automatically.</>,
    <>The main risk in replay is hindsight: remembering what the market did next. Hiding the dates removes most of it.</>,
    <>
      With one rate a day, a stop is checked once a day. In the Player&rsquo;s data a {francStopPips}-pip stop on EUR/CHF
      set on {fmtDate("2015-01-14")} closed at {fmtR(francTrade.r)}.
    </>,
  ],
  sections: [
    {
      id: "what-it-is",
      title: "What is bar replay?",
      body: (
        <>
          <p>
            A price chart is made of bars, each covering one period: a minute, an hour, a day. Bar replay takes a chart
            of the past, cuts it at a date you choose, and then adds the hidden bars back one at a time, at the press of
            a button or at a set speed. While it plays you can buy and sell with pretend money, and the tool keeps score.
          </p>
          <p>
            The name comes from charting software. TradingView, for example, lists{" "}
            <Ext href={sources.tradingviewPricing}>&ldquo;Trading in bar replay&rdquo;</Ext> among the features of its
            plans. The idea is the same in every tool: the chart is real, the future is hidden, and the decisions are
            yours.
          </p>
          <p>
            In <Link href="/">the Player</Link> on this site a bar is one trading day, because its data is one published
            rate per pair per day. It draws {WINDOW} days of history, then adds a day per step when you press play, at{" "}
            {speedList} days per second, or one day at a time with the step button.
          </p>
        </>
      ),
    },
    {
      id: "replay-vs-backtest",
      title: "How is replay different from backtesting?",
      body: (
        <>
          <p>
            In everyday use the two words overlap, and some products sell replay under the name backtesting. The
            useful distinction is who makes the decisions.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Replay and automated backtesting compared</caption>
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">Replay</th>
                  <th scope="col">Automated backtest</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Who decides</th>
                  <td>You, bar by bar</td>
                  <td>A rule written in advance, with no exceptions</td>
                </tr>
                <tr>
                  <th scope="row">What is measured</th>
                  <td>Your decisions, including the inconsistent ones</td>
                  <td>The rule</td>
                </tr>
                <tr>
                  <th scope="row">How many trades it covers</th>
                  <td>As many as you can decide by hand</td>
                  <td>As many as the history holds</td>
                </tr>
                <tr>
                  <th scope="row">Typical tool</th>
                  <td>A chart with a play button</td>
                  <td>
                    A strategy tester, such as the one in <Ext href={sources.mt5}>MetaTrader 5</Ext>, which is built for
                    testing trading robots
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Replay is the right tool when the thing you want to improve is your own judgement and discipline. If the
            question is whether a mechanical rule would have paid, a backtest answers it faster and without your
            memory getting in the way.
          </p>
        </>
      ),
    },
    {
      id: "session",
      title: "What does a useful replay session look like?",
      body: (
        <>
          <p>Six steps, in this order.</p>
          <ol>
            <li>
              <strong>Write the rule before you press play.</strong> What makes you enter, where the stop goes, what
              makes you exit. A sentence each is enough. Without it there is nothing to judge the session against.
            </li>
            <li>
              <strong>Hide the dates.</strong> Switch on blind mode. The Player then picks a start it does not tell you
              and labels the chart in days from the start, so you cannot recognise the year.
            </li>
            <li>
              <strong>Set the risk once.</strong> Enter the share of the account you are willing to lose on a trade and
              the stop distance in pips. The ticket works out the size, and shows the units, the risk in dollars and the
              margin before you commit.
            </li>
            <li>
              <strong>Play forward only.</strong> The Player has no rewind. Take each trade as your rule says, and let
              the stop, the target or your exit rule close it.
            </li>
            <li>
              <strong>Read the report.</strong> When the session ends, look at the expectancy in R and the largest
              drawdown before the return.{" "}
              <Link href="/guides/reading-your-session-report">How to read a replay session report</Link> explains each
              figure.
            </li>
            <li>
              <strong>Run it again somewhere else.</strong> Another period, another pair. The Player keeps your last ten
              sessions in the browser so you can compare them.
            </li>
          </ol>
          <p>
            A default session is {DEFAULT_LENGTH} trading days, about a year of rates. One session is a small sample, so
            treat the first few as practice at running the routine.
          </p>
        </>
      ),
    },
    {
      id: "mistakes",
      title: "What makes replay results flatter you?",
      body: (
        <>
          <ul>
            <li>
              <strong>Knowing the ending.</strong> If you start a session on EUR/USD in the summer of 2008, you already
              know which way to lean. Use blind mode for practice and keep the famous episodes for study.
            </li>
            <li>
              <strong>Restarting after a bad trade.</strong> A session you restarted until it went well is not a record
              of anything.
            </li>
            <li>
              <strong>Changing the risk mid-session.</strong> Doubling the size after a loss turns a test of your rule
              into a test of your luck.
            </li>
            <li>
              <strong>Practising only on dramatic periods.</strong> Crises make memorable charts, and most days are not
              like them. A random start gives you the ordinary market as well.
            </li>
            <li>
              <strong>Reading one good session as proof.</strong> Results in a simulation say nothing certain about
              results with money. Most retail accounts that trade for real lose, as the figures in{" "}
              <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>{" "}
              show.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "daily-data",
      title: "What changes when a bar is a whole day?",
      body: (
        <>
          <p>
            The Player&rsquo;s data is the European Central Bank&rsquo;s reference rate: one rate per pair per day, from{" "}
            {fmtDate(dataset.firstDate)}. It does not know the day&rsquo;s high or low, so it draws a line instead of
            candlesticks, and it can only act once a day. Every order is filled at the day&rsquo;s published rate, adjusted
            by half an assumed spread, and stops and targets are checked against that one rate.
          </p>
          <p>
            The consequence is that a stop is a level that gets checked, not a price you are promised. An example from
            the data: a long position in EUR/CHF opened on {fmtDate("2015-01-14")} at a rate of{" "}
            {rateText("EURCHF", "2015-01-14")}, risking 1% of the account with a stop {francStopPips} pips away. The
            next published rate was {rateText("EURCHF", "2015-01-15")}, {pipsText("EURCHF", "2015-01-14", "2015-01-15")}{" "}
            pips lower. The Player closes the trade at that rate, for a result of {fmtMoney(francTrade.pnl)}, which is{" "}
            {fmtR(francTrade.r)} against a planned risk of {fmtMoney(francTrade.riskUsd)}.
          </p>
          <p>
            Daily replay therefore suits decisions that play out over days and weeks: where to enter a trend, how far
            away to put a stop, how large to make the position, when to give up. It cannot rehearse anything that
            happens within a day. For minute or hourly charts you need a tool with intraday data, and{" "}
            <Link href="/guides/forex-replay-tools-compared">forex replay and backtesting tools compared</Link> lists
            what several of them offer.
          </p>
        </>
      ),
    },
    {
      id: "where-to-start",
      title: "Where is a good place to start?",
      body: (
        <>
          <p>
            Two kinds of session teach different things. A blind session on a random start is practice: it shows how you
            decide when you do not know the period. A <Link href="/scenarios">scenario</Link> is study: it starts the
            Player just before a known episode, such as{" "}
            <Link href="/scenarios/swiss-franc-2015">the day the Swiss franc floor broke</Link> or{" "}
            <Link href="/scenarios/brexit-vote-2016">the pound after the Brexit vote</Link>, so you can see what a
            position sized your way would have gone through.
          </p>
          <p>
            Start with <Link href="/">the Player</Link> as it loads, press play, and place one trade with the default
            ticket to see how the stop, the target and the report behave. Then switch on blind mode.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What is bar replay in trading?",
      answer:
        "Bar replay is a feature of charting tools that hides everything after a chosen date on a past chart and then reveals it one bar at a time, so that you can place pretend trades without knowing what comes next.",
    },
    {
      question: "Is bar replay the same as backtesting?",
      answer:
        "Not quite. In replay you make each decision by hand as the chart advances, so it measures your judgement. In an automated backtest a rule written in advance is applied to the whole history, so it measures the rule.",
    },
    {
      question: "Can I use bar replay for free without an account?",
      answer: `Forex Player replays daily exchange rates since ${fmtDate(dataset.firstDate)} in the browser with no account. It works from one rate a day, so it has no intraday charts.`,
    },
    {
      question: "Why did my stop lose more than I planned in the Player?",
      answer: `The Player knows one rate a day, so a stop is checked once a day and the trade closes at that day's rate, not at the stop level. When the rate jumps past the stop the loss is larger than planned: a ${francStopPips}-pip stop on EUR/CHF set on ${fmtDate("2015-01-14")} closed at ${fmtR(francTrade.r)}.`,
    },
  ],
  sources: [
    { label: "European Central Bank: euro foreign exchange reference rates (the rates quoted)", url: dataset.sourceUrl },
    { label: "TradingView: plan comparison listing \"Trading in bar replay\"", url: sources.tradingviewPricing },
    { label: "MetaTrader 5: Strategy Tester for automated trading robots", url: sources.mt5 },
  ],
  related: [
    { href: "/", label: "Open the Player and press play" },
    { href: "/scenarios", label: "Scenarios: replay eight historic episodes" },
    { href: "/guides/reading-your-session-report", label: "How to read a replay session report" },
    { href: "/guides/forex-replay-tools-compared", label: "Forex replay and backtesting tools compared" },
  ],
};
