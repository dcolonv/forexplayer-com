import Link from "next/link";
import { Ext } from "@/components/ui";
import { breakevenWinRate, expectancyR } from "@/lib/calc";
import { advance, newSession, openPosition } from "@/lib/engine";
import { indexOf, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtR } from "@/lib/format";
import { getSeries } from "@/lib/rates.server";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or by the site's own functions.
const ratios = [0.5, 1, 1.5, 2, 3, 5];
const breakeven = (ratio: number) => fmtPct(breakevenWinRate(ratio) * 100, 2, false);

const winRates = [30, 40, 50, 60, 70];
const expectancyRatios = [0.5, 1, 1.5, 2, 3];
const expectancy = (winRatePct: number, ratio: number) => fmtR(expectancyR(winRatePct / 100, ratio));

// With a spread of `spread` pips and a stop `stop` pips from the mid rate, a loss at the stop is
// (stop + spread) pips and a win at a target of ratio × stop is (ratio × stop − spread) pips.
// In units of risk: a loss of 1 + c and a win of ratio − c, where c = spread ÷ stop.
const costShare = (spreadPips: number, stopPips: number) => spreadPips / stopPips;
const breakevenWithCost = (ratio: number, c: number) => (1 + c) * breakevenWinRate(ratio);
const spreadPips = 1;
const stops = [100, 50, 20, 10];
const costRatio = 2;
const costExample = { stop: 20, c: costShare(spreadPips, 20) };

/** Chance of `atLeast` or more wins in `trades` independent trades that each win with probability `p`. */
function chanceOfAtLeast(trades: number, atLeast: number, p: number): number {
  let term = (1 - p) ** trades;
  let total = 0;
  for (let wins = 0; wins <= trades; wins++) {
    if (wins >= atLeast) total += term;
    term *= ((trades - wins) / (wins + 1)) * (p / (1 - p));
  }
  return total;
}
const sampleSizes = [10, 20, 50, 100];
const sixtyOrBetter = (trades: number) => chanceOfAtLeast(trades, Math.ceil(0.6 * trades - 1e-9), 0.5) * 100;

// The Player's own rules applied to EUR/CHF on 14 January 2015: 1% at risk, a stop 100 pips away.
const francSeries = getSeries("EURCHF");
const francSettings = { leverage: 30, spreadPips: 2, pip: 0.0001 };
const francOpened = openPosition(newSession(francSeries, indexOf("EURCHF", "2015-01-14"), 250), francSeries, francSettings, {
  direction: 1,
  riskPct: 1,
  stopPips: 100,
  targetR: 2,
});
if (francOpened.error || !francOpened.session.position) throw new Error("The EUR/CHF example did not open");
const francRisk = francOpened.session.position.riskUsd;
const francTrade = advance(francOpened.session, francSeries, francSettings).trades[0];

const sources = {
  snb: "https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2015/pre_20150115/publications0_en/pre_20150115.en.pdf",
  ecb: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
};

export const guide: Guide = {
  slug: "risk-reward-and-win-rate",
  title: "Risk-reward and win rate: the breakeven table",
  description:
    "The win rate needed to break even is 1 ÷ (1 + reward-to-risk): 33.33% at 2 to 1, 50% at 1 to 1. The breakeven table, expectancy in R, and what costs do to both.",
  summary: "The breakeven win rate for each reward-to-risk ratio, expectancy in R, what the spread adds, and why a loss can be larger than 1R.",
  topic: "risk",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      The win rate a strategy needs to break even is 1 ÷ (1 + reward-to-risk). With targets twice as far away as stops
      that is {breakeven(2)} of trades; with targets and stops the same distance away it is {breakeven(1)}. Neither
      number means much alone: the two together, less costs, give the average result per trade.
    </>
  ),
  keyPoints: [
    <>Breakeven win rate = 1 ÷ (1 + reward-to-risk), before costs.</>,
    <>
      At a reward-to-risk of 1 the breakeven win rate is {breakeven(1)}, at 2 it is {breakeven(2)}, at 3 it is{" "}
      {breakeven(3)}.
    </>,
    <>
      Expectancy in R = win rate × reward-to-risk − (1 − win rate). A 40% win rate at 2 to 1 is {expectancy(40, 2)} per
      trade; the same win rate at 1 to 1 is {expectancy(40, 1)}.
    </>,
    <>
      Costs raise every breakeven. A 1-pip spread on a 20-pip stop lifts the breakeven at 2 to 1 from {breakeven(2)} to{" "}
      {fmtPct(breakevenWithCost(2, costExample.c) * 100, 2, false)}.
    </>,
    <>
      A loss is not always 1R. In this site&rsquo;s data a stop on EUR/CHF placed the day before the Swiss franc floor
      broke was filled at {fmtR(francTrade.r)}.
    </>,
  ],
  sections: [
    {
      id: "breakeven",
      title: "What win rate do I need to break even?",
      body: (
        <>
          <p>
            Reward-to-risk is the distance to the target divided by the distance to the stop. If every win makes that
            multiple of what every loss costs, the wins pay for the losses when:
          </p>
          <p className="formula">breakeven win rate = 1 ÷ (1 + reward-to-risk)</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Breakeven win rate by reward-to-risk ratio, before costs</caption>
              <thead>
                <tr>
                  <th scope="col">Reward-to-risk</th>
                  <th scope="col" className="num">Breakeven win rate</th>
                  <th scope="col" className="num">Losses one win pays for</th>
                </tr>
              </thead>
              <tbody>
                {ratios.map((ratio) => (
                  <tr key={ratio}>
                    <th scope="row">{ratio} to 1</th>
                    <td className="num">{breakeven(ratio)}</td>
                    <td className="num">{ratio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The formula comes from setting the two sides equal. With a win rate <em>p</em>, the wins bring in{" "}
            <em>p</em> × reward and the losses take (1 − <em>p</em>) × risk. They balance when <em>p</em> = risk ÷ (risk
            + reward). The <Link href="/calculators/risk-reward">risk-reward calculator</Link> does this for any ratio.
          </p>
        </>
      ),
    },
    {
      id: "what-is-r",
      title: "What is R?",
      body: (
        <>
          <p>
            R is the amount a trade puts at risk: the loss if it closes exactly at its stop. Measuring results in R
            takes the position size out of the picture. A trade that made twice what it risked is +2R whether the risk
            was $20 or $2,000, and a trade stopped out at its level is −1R.
          </p>
          <p>
            The Player reports every trade this way. Its order ticket offers targets at 1R, 1.5R, 2R, 3R and 5R, which
            are reward-to-risk ratios of 1, 1.5, 2, 3 and 5.
          </p>
        </>
      ),
    },
    {
      id: "expectancy",
      title: "What is expectancy?",
      body: (
        <>
          <p>
            Expectancy is the average result per trade, in R. It puts win rate and reward-to-risk into one number, which
            is the only way either of them says anything.
          </p>
          <p className="formula">expectancy (R) = win rate × reward-to-risk − (1 − win rate)</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Expectancy in R per trade by win rate and reward-to-risk, before costs</caption>
              <thead>
                <tr>
                  <th scope="col">Win rate</th>
                  {expectancyRatios.map((ratio) => (
                    <th key={ratio} scope="col" className="num">
                      {ratio} to 1
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {winRates.map((winRate) => (
                  <tr key={winRate}>
                    <th scope="row">{winRate}%</th>
                    {expectancyRatios.map((ratio) => (
                      <td key={ratio} className="num">
                        {expectancy(winRate, ratio)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Read across the 40% row: {expectancy(40, 1)} per trade at 1 to 1 and {expectancy(40, 2)} at 2 to 1. Read down
            the 1 to 1 column: {expectancy(40, 1)} at 40% and {expectancy(60, 1)} at 60%. A high win rate with small wins
            and a lower win rate with large wins can come to the same thing: 60% at 1 to 1 is {expectancy(60, 1)} per
            trade and 40% at 2 to 1 is {expectancy(40, 2)}.
          </p>
          <p>
            The table assumes every win is exactly the full reward and every loss exactly 1R. Real trades are closed
            early, held past the target or stopped beyond their level, so the expectancy in a session report is the
            plain average of the R of each trade.
          </p>
        </>
      ),
    },
    {
      id: "fair-coin",
      title: "Does a better ratio give an edge?",
      body: (
        <>
          <p>
            Not by itself. Suppose a price moved like a fair coin, one step up or down with equal chance and no memory.
            The chance that it reaches a target two stop-distances away before it reaches the stop is exactly 1 in 3,
            and in general 1 ÷ (1 + reward-to-risk). That is the breakeven win rate.
          </p>
          <p>
            Under that assumption every row of the breakeven table has an expectancy of zero before costs and less than
            zero after them. Moving the target further away lowers the win rate by just enough to cancel the larger
            wins. A ratio is a choice about the shape of the results, many small wins or a few large ones. Whether the
            win rate ends up above the breakeven line depends on whether the decisions do better than a coin, not on
            the ratio chosen.
          </p>
        </>
      ),
    },
    {
      id: "costs",
      title: "What do costs do to the breakeven rate?",
      body: (
        <>
          <p>
            They raise it. A long trade in the Player is filled at the day&rsquo;s rate plus half the assumed spread on
            the way in and at the rate less half the spread on the way out (a short trade is the mirror image), so each
            round trip costs one spread. Measured from the rate, a
            trade stopped at its level loses the stop distance plus the spread, and a trade closed at its target makes
            the target distance less the spread.
          </p>
          <p className="formula">breakeven win rate with costs = (1 + spread ÷ stop) ÷ (1 + reward-to-risk)</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Breakeven win rate at 2 to 1 with a 1-pip spread, by stop distance</caption>
              <thead>
                <tr>
                  <th scope="col">Stop distance</th>
                  <th scope="col" className="num">Spread as a share of the stop</th>
                  <th scope="col" className="num">Breakeven at {costRatio} to 1</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">No spread</th>
                  <td className="num">{fmtPct(0, 0, false)}</td>
                  <td className="num">{breakeven(costRatio)}</td>
                </tr>
                {stops.map((stop) => (
                  <tr key={stop}>
                    <th scope="row">{stop} pips</th>
                    <td className="num">{fmtPct(costShare(spreadPips, stop) * 100, 0, false)}</td>
                    <td className="num">{fmtPct(breakevenWithCost(costRatio, costShare(spreadPips, stop)) * 100, 2, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The table uses a spread of {spreadPips} pip, the Player&rsquo;s default assumption for the major pairs. It is
            an assumption, not a quote: real spreads differ by broker and by hour. The pattern holds whatever the
            figure. The closer the stop, the larger the share of each trade that goes to costs, and the more often the
            trade has to win. Financing charges for holding a position overnight are a further cost that the Player
            does not model.
          </p>
        </>
      ),
    },
    {
      id: "more-than-1r",
      title: "Why can a loss be bigger than 1R?",
      body: (
        <>
          <p>
            Because a stop is an instruction to close at the next price available, and the next price can be far beyond
            it. The Player knows one rate a day, so it checks stops once a day and closes the trade at that day&rsquo;s
            published rate, never at the stop level.
          </p>
          <p>
            The clearest case in its data: a long position in EUR/CHF opened on {fmtDate("2015-01-14")} at a reference
            rate of {rateText("EURCHF", "2015-01-14")}, with 1% at risk and a stop 100 pips away, which is{" "}
            {fmtNumber(francTrade.units)} units and {fmtMoney(francRisk)} at risk. The next day the Swiss National Bank
            announced that it was{" "}
            <Ext href={sources.snb}>&ldquo;discontinuing the minimum exchange rate of CHF 1.20 per euro&rdquo;</Ext>, and
            the reference rate was {rateText("EURCHF", "2015-01-15")}. The trade closes at that rate for{" "}
            {fmtMoney(francTrade.pnl)}, which is {fmtR(francTrade.r)}. One trade cost about as much as{" "}
            {Math.round(Math.abs(francTrade.r))} losses at the stop.
          </p>
          <p>
            Every figure in the tables above assumes losses of 1R. A result like this one is outside them, which is a
            reason to treat a breakeven table as a floor and not as a forecast. You can replay those days in the{" "}
            <Link href="/scenarios/swiss-franc-2015">Swiss franc scenario</Link>.
          </p>
        </>
      ),
    },
    {
      id: "sample-size",
      title: "How many trades before a win rate means anything?",
      body: (
        <>
          <p>
            More than one session gives you. Take a strategy with a true win rate of exactly 50%, and trades that are
            independent of each other. The chance that a sample of its trades shows a win rate of 60% or better is:
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Chance of seeing a win rate of 60% or better when the true win rate is 50%</caption>
              <thead>
                <tr>
                  <th scope="col">Trades in the sample</th>
                  <th scope="col" className="num">Chance of 60% or better</th>
                </tr>
              </thead>
              <tbody>
                {sampleSizes.map((trades) => (
                  <tr key={trades}>
                    <th scope="row">{trades}</th>
                    <td className="num">{fmtPct(sixtyOrBetter(trades), 1, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            After 10 trades a coin toss shows a win rate of 60% or better {fmtPct(sixtyOrBetter(10), 1, false)} of the
            time. The same works in the other direction: a method that wins more often than it needs to can show a poor
            win rate over a short run. A replay session is a small
            sample, and <Link href="/guides/reading-your-session-report">how to read a session report</Link> covers what
            its numbers can and cannot tell you. What a run of losses does to an account is in{" "}
            <Link href="/guides/drawdown-and-recovery">drawdown and recovery</Link>.
          </p>
          <p>
            Regulators&rsquo; figures show that most retail accounts lose money. They are set out in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What win rate do I need with a 1 to 2 risk-reward ratio?",
      answer: `${breakeven(2)} before costs: one win of 2R pays for two losses of 1R. Costs raise it. With a 1-pip spread on a 20-pip stop the breakeven is ${fmtPct(breakevenWithCost(2, costExample.c) * 100, 2, false)}.`,
    },
    {
      question: "What is a good risk-reward ratio?",
      answer:
        "No ratio is good on its own. Each one has a breakeven win rate, 1 ÷ (1 + reward-to-risk), and what matters is whether the win rate actually achieved is above it after costs. A higher ratio lowers the win rate needed and puts the target further away.",
    },
    {
      question: "What does expectancy mean in trading?",
      answer: `The average result per trade, measured in R, the amount risked. With fixed wins and losses it is win rate × reward-to-risk − (1 − win rate): a 40% win rate at 2 to 1 gives ${expectancy(40, 2)} per trade.`,
    },
    {
      question: "Can a losing trade cost more than 1R?",
      answer: `Yes. A stop is filled at the next available price, which can be beyond the stop level. In the Player, a long EUR/CHF trade opened on 14 January 2015 with a 100-pip stop closes at the next day's rate for ${fmtR(francTrade.r)}.`,
    },
  ],
  sources: [
    { label: "Swiss National Bank press release, 15 January 2015: minimum exchange rate discontinued", url: sources.snb },
    { label: "European Central Bank: euro foreign exchange reference rates (the EUR/CHF rates quoted)", url: sources.ecb },
  ],
  related: [
    { href: "/calculators/risk-reward", label: "Risk-reward calculator" },
    { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery: what a losing run costs" },
    { href: "/guides/reading-your-session-report", label: "How to read a replay session report" },
    { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out: sizing a position" },
  ],
};
