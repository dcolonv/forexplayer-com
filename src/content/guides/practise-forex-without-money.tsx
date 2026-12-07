import Link from "next/link";
import { Ext } from "@/components/ui";
import { SPEEDS } from "@/components/player/state";
import { pairs } from "@/data/pairs";
import { DEFAULT_LENGTH, START_BALANCE } from "@/lib/engine";
import { fmtDate, fmtMoney, fmtNumber } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { WINDOW } from "@/lib/series";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or from the Player's own constants.
const slowest = SPEEDS[0];
const fastest = SPEEDS[SPEEDS.length - 1];
const secondsAtSlowest = DEFAULT_LENGTH / slowest;
const secondsAtFastest = DEFAULT_LENGTH / fastest;
const minutesAtSlowest = secondsAtSlowest / 60;
const speedList = `${SPEEDS.slice(0, -1).join(", ")} or ${fastest}`;

const sources = {
  mt5: "https://www.metatrader5.com/en/automated-trading/strategy-tester",
};

export const guide: Guide = {
  slug: "practise-forex-without-money",
  title: "How to practise forex trading without risking money",
  description:
    "Three ways to practise forex with no money at stake: replaying past rates, a demo account, and testing a written rule. What each one shows and what none can.",
  summary: "Replay, demo accounts and rule testing compared: what each way of practising shows, what it hides, and a routine that makes the practice count.",
  topic: "practice",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      There are three ways to practise forex without money: replay past rates and trade them as if they were live, place
      pretend trades on a broker&rsquo;s demo account, or write a rule down and test it against history. Replay gives the
      most decisions per hour, a demo teaches the platform and the pace of a live market, and a rule test checks the rule
      instead of you. None of them shows how you behave when the money is real.
    </>
  ),
  keyPoints: [
    <>
      Replay compresses time: a {DEFAULT_LENGTH}-day session in the Player takes between {fmtNumber(secondsAtFastest)}{" "}
      seconds and about {fmtNumber(Math.round(minutesAtSlowest))} minutes of playback, depending on the speed.
    </>,
    <>A demo account runs at the speed of the market, so a trade held for two weeks takes two weeks to practise.</>,
    <>Testing a written rule against history measures the rule. Replay and demo trading measure your decisions.</>,
    <>
      Practice results are not a forecast of results with money. Regulators&rsquo; figures show that most retail accounts
      lose.
    </>,
  ],
  sections: [
    {
      id: "ways",
      title: "What are the ways to practise forex without money?",
      body: (
        <>
          <p>Each method removes the money and keeps a different part of the real thing.</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Three ways to practise forex without money, compared</caption>
              <thead>
                <tr>
                  <th scope="col">Method</th>
                  <th scope="col">What you do</th>
                  <th scope="col">What it is good for</th>
                  <th scope="col">What it leaves out</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Replay</th>
                  <td>Hide the future on a past chart, reveal it one step at a time, and trade as you go</td>
                  <td>Many decisions in a short time; sizing and stop discipline; seeing how past episodes unfolded</td>
                  <td>Live execution, and the wait between decisions</td>
                </tr>
                <tr>
                  <th scope="row">Demo account</th>
                  <td>Place orders with pretend money on a broker&rsquo;s platform while prices move live</td>
                  <td>Learning the platform and its order types; feeling the real pace of a market</td>
                  <td>Speed: one day of practice per day of market</td>
                </tr>
                <tr>
                  <th scope="row">Rule test (backtest)</th>
                  <td>Write the rule down, apply it mechanically to history, count the results</td>
                  <td>Finding out whether a rule had an edge in the period tested</td>
                  <td>You: no decision is made under uncertainty</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The three fit together. A rule test tells you whether an idea is worth practising, replay lets you practise
            applying it by hand a few hundred times, and a demo account shows you what placing those orders looks like on
            the platform you would use.
          </p>
        </>
      ),
    },
    {
      id: "replay",
      title: "What is replay good for?",
      body: (
        <>
          <p>
            Volume. A position trade that lasts three weeks gives you one decision to learn from in three weeks of demo
            trading. In replay the same three weeks pass in seconds, so an evening holds more entries, exits and sizing
            decisions than months of waiting would.
          </p>
          <p>
            The Player on this site is a replay tool. It plays one trading day per step at {speedList} days per second,
            which puts a {DEFAULT_LENGTH}-day session at {fmtNumber(secondsAtSlowest)} seconds of playback at the slowest
            speed and {fmtNumber(secondsAtFastest)} at the fastest, plus whatever time you spend paused and thinking. It
            starts every session with a paper account of {fmtMoney(START_BALANCE, "USD", 0)} and sizes each trade from
            the risk and stop you enter.
          </p>
          <p>
            Replay has one weakness to guard against: you may remember the period. Blind mode hides the dates and picks
            the start for you, so the chart cannot remind you what happened next.{" "}
            <Link href="/guides/what-is-bar-replay">What bar replay is and how to practise with it</Link> covers a full
            session step by step.
          </p>
        </>
      ),
    },
    {
      id: "demo",
      title: "What is a demo account good for?",
      body: (
        <>
          <p>
            A demo account is a practice account on a broker&rsquo;s trading platform: the prices move as the market
            moves, and the orders are filled against pretend money. It is the place to learn the mechanics you will not
            find in a replay tool, such as how the order ticket works, which order types exist, and how the platform
            reports margin.
          </p>
          <p>
            Its limit is time. A demo cannot run faster than the market, so the number of trades you can practise is the
            number the market offers while you watch. What a demo includes, how long it stays open and how closely its
            prices and fills match a funded account are set by each provider, so read the terms of the one you use.
          </p>
        </>
      ),
    },
    {
      id: "backtest",
      title: "What is a rule test good for?",
      body: (
        <>
          <p>
            A rule test, usually called a backtest, removes judgement on purpose. You state the entry, the stop, the
            exit and the size in words that leave no choice, then apply them to every case in the history and add up the
            results. Software can do the adding: the{" "}
            <Ext href={sources.mt5}>Strategy Tester in MetaTrader 5</Ext>, for example, is built for testing automated
            trading robots.
          </p>
          <p>
            The result says something about the rule in that period and nothing about whether you would have followed
            it. That second question is what replay and demo trading are for.
          </p>
        </>
      ),
    },
    {
      id: "limits",
      title: "What can no simulation show you?",
      body: (
        <>
          <p>Three things are missing from every method above.</p>
          <ul>
            <li>
              <strong>Real fills.</strong> A simulator decides the price you get. The Player fills every order at the
              day&rsquo;s published rate plus or minus half a spread that it assumes, and it says so. A live order is
              filled at whatever the market offers at that moment.
            </li>
            <li>
              <strong>Costs you are not charged.</strong> The Player does not model the financing charge for holding a
              position overnight, and its spread is an assumption you can change, not a quote.
            </li>
            <li>
              <strong>Your own reaction to losing money.</strong> A paper loss costs nothing, so decisions that are easy
              in practice can be hard with a balance at stake.
            </li>
          </ul>
          <p>
            For that reason a good practice record is evidence that you can follow a plan, and no more. It is not a
            forecast. Among people who trade with real money, regulators have found again and again that most retail
            accounts lose, and the figures are collected in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
        </>
      ),
    },
    {
      id: "routine",
      title: "How do you make practice count?",
      body: (
        <>
          <p>Practice teaches something when each session is set up so that the result can be read afterwards.</p>
          <ol>
            <li>
              <strong>Write the rule first.</strong> One or two sentences: what makes you enter, where the stop goes,
              when you get out. If you cannot write it, you are practising guessing.
            </li>
            <li>
              <strong>Fix the risk per trade.</strong> Choose a percentage of the account and keep it for the whole
              session, so that results are comparable from trade to trade.
            </li>
            <li>
              <strong>Hide what you can.</strong> In replay, use blind mode. The less you know about the period, the more
              the session resembles a real one.
            </li>
            <li>
              <strong>Do not undo.</strong> Take every result as it comes, including the trades you regret a day later.
            </li>
            <li>
              <strong>Read the report, not the balance.</strong> The balance of one session is mostly luck. The average
              result per trade and the largest drawdown say more.
            </li>
            <li>
              <strong>Repeat on different periods and pairs.</strong> One session is a small sample. A rule that only
              worked in one year of one pair has not been tested.
            </li>
          </ol>
        </>
      ),
    },
    {
      id: "this-site",
      title: "Where does Forex Player fit?",
      body: (
        <>
          <p>
            <Link href="/">The Player</Link> is replay with nothing to set up: no account, no download, no payment. It
            holds up to {fmtNumber(dataset.days)} days of rates for each of {pairs.length} currency pairs, the longest
            running from {fmtDate(dataset.firstDate)} to {fmtDate(dataset.lastDate)}, and draws {WINDOW} days of history before the
            first day you play.
          </p>
          <p>
            Its data is the European Central Bank&rsquo;s euro foreign exchange reference rates, which is one rate per
            pair per day. That makes it suited to practising decisions that play out over days and weeks, and unsuited
            to anything decided within a day. There are no intraday prices and no candlesticks, and a stop is checked
            once a day against the published rate. The rules are set out in full on{" "}
            <Link href="/methodology">how the Player works</Link>. For intraday charts, see{" "}
            <Link href="/guides/forex-replay-tools-compared">forex replay and backtesting tools compared</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "Can I practise forex trading without opening an account?",
      answer: `Yes. Forex Player replays up to ${fmtNumber(dataset.days)} days of daily exchange rates for each of ${pairs.length} currency pairs in the browser, with a paper account of ${fmtMoney(START_BALANCE, "USD", 0)}, and asks for no account, download or payment.`,
    },
    {
      question: "Is replay or a demo account better for practice?",
      answer:
        "They practise different things. Replay compresses time, so it gives many more decisions per hour and suits practising entries, exits and position size. A demo account runs at the speed of the market and suits learning the platform and its order types.",
    },
    {
      question: "Do good results in practice mean I will make money?",
      answer:
        "No. A simulator sets its own fills and leaves out costs and the pressure of real losses, so a practice record shows that you can follow a plan and nothing more. Regulators' figures show that most retail accounts trading with real money lose.",
    },
    {
      question: "How long does a practice session take in the Player?",
      answer: `A ${DEFAULT_LENGTH}-day session is ${fmtNumber(secondsAtSlowest)} seconds of playback at ${slowest} day per second and ${fmtNumber(secondsAtFastest)} seconds at ${fastest} days per second, plus the time you spend paused.`,
    },
  ],
  sources: [
    { label: "European Central Bank: euro foreign exchange reference rates (the Player's data)", url: dataset.sourceUrl },
    { label: "MetaTrader 5: Strategy Tester for automated trading robots", url: sources.mt5 },
  ],
  related: [
    { href: "/guides/what-is-bar-replay", label: "What bar replay is and how to practise with it" },
    { href: "/guides/forex-replay-tools-compared", label: "Forex replay and backtesting tools compared" },
    { href: "/guides/reading-your-session-report", label: "How to read a replay session report" },
    { href: "/methodology", label: "How the Player works, rule by rule" },
  ],
};
