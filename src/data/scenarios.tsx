// The historic episodes that can be replayed. Event facts are quoted from the primary
// sources listed with each scenario (read on the dates in docs/RESEARCH.md). Every rate,
// percentage and trade result is computed from the dataset when the site is built.

import Link from "next/link";
import type { ReactNode } from "react";
import { Ext, type Source } from "@/components/ui";
import { suggestStopPips } from "@/lib/engine";
import { runExample, type Example } from "@/lib/examples.server";
import {
  averageDailyPips,
  changeText,
  daysBelow,
  dayMoveText,
  firstAbove,
  indexOf,
  isHighestRate,
  isLargestDailyMove,
  isLargestDailyRise,
  isLowestRate,
  lastBelowBefore,
  range,
  rate,
  rateText,
  sessionRange,
} from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { getSeries } from "@/lib/rates.server";
import slugs from "./slugs.json";

export type Scenario = {
  slug: string;
  /** The h1 and the <title>. */
  title: string;
  /** A shorter <title> for search results, when the h1 is too long for one (55 characters at most). */
  metaTitle?: string;
  /** Short name for cards and lists. */
  short: string;
  description: string;
  summary: string;
  pairId: string;
  /** First playable day. */
  start: string;
  /** Session length in published days. */
  length: number;
  published: string;
  updated: string;
  lead: ReactNode;
  /** Rows of the day-by-day table. Rates and daily changes are added from the data. */
  keyDates: { date: string; note: ReactNode }[];
  /** What happened, with each fact linked to where it is stated. */
  account: ReactNode;
  /** What replaying it shows about the Player's rules. Not advice. */
  shows: ReactNode;
  sources: Source[];
  related: { href: string; label: string }[];
};

const ECB_RATES = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";
const ecbSource: Source = { label: "European Central Bank: euro foreign exchange reference rates (all rates on this page)", url: ECB_RATES };

/** "10,000 units", the stop level, the exit and the result of an example trade, as a sentence fragment. */
function outcome(example: Example): string {
  const { trade, pair } = example;
  if (!trade || !example.exitDate) return "was still open a year later";
  return `closes at ${fmtRate(trade.exitPrice, pair.decimals)} on ${fmtDate(example.exitDate)} for ${fmtSignedMoney(trade.pnl)}, which is ${fmtR(trade.r)}`;
}

// ── Examples run through the Player's engine ────────────────────────────────
const francLong = runExample({ pairId: "EURCHF", date: "2015-01-14", direction: 1, riskPct: 1, stopPips: 100, targetR: null });
const brexitLong = runExample({ pairId: "GBPUSD", date: "2016-06-23", direction: 1, riskPct: 1, stopPips: 100, targetR: null });
const yenShort = runExample({ pairId: "USDJPY", date: "2024-07-11", direction: -1, riskPct: 1, stopPips: 200, targetR: 2 });
const yenLong = runExample({ pairId: "USDJPY", date: "2024-07-11", direction: 1, riskPct: 1, stopPips: 200, targetR: 2 });
const euroShort = runExample({ pairId: "EURUSD", date: "2000-09-21", direction: -1, riskPct: 1, stopPips: 100, targetR: null });

// ── Figures used in more than one place ─────────────────────────────────────
const floorYears = range("EURCHF", "2011-09-06", "2015-01-14");
const floorLastWeeks = range("EURCHF", "2014-12-01", "2015-01-14");
const francAfter = range("EURCHF", "2015-01-15", "2015-03-31");
const brexitSession = sessionRange("GBPUSD", "2016-05-23", 125);
const parityDays = daysBelow("EURUSD", 1, "2022-01-03", "2022-12-30");
const parityBefore = lastBelowBefore("EURUSD", 1, "2022-01-03");
const parityYear = range("EURUSD", "2022-01-03", "2022-12-30");
const yenSession = sessionRange("USDJPY", "2024-06-03", 125);
const crisis = range("EURUSD", "2008-07-01", "2008-12-31");
const calmPips = averageDailyPips("EURUSD", "2008-01-02", "2008-06-30");
const stormPips = averageDailyPips("EURUSD", "2008-09-15", "2008-12-31");
const eurusd = getSeries("EURUSD");
const stopJuly2008 = suggestStopPips(eurusd, indexOf("EURUSD", "2008-07-01"), 0.0001);
const stopOct2008 = suggestStopPips(eurusd, indexOf("EURUSD", "2008-10-27"), 0.0001);
const audLowBefore = lastBelowBefore("AUDUSD", rate("AUDUSD", "2020-03-19"), "2020-03-19");
const audBack = firstAbove("AUDUSD", rate("AUDUSD", "2020-02-03"), "2020-03-19");
const poundBack = firstAbove("GBPUSD", rate("GBPUSD", "2022-09-22"), "2022-09-28");

const snb2015 =
  "https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2015/pre_20150115/publications0_en/pre_20150115.en.pdf";
const snb2011 =
  "https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2011/pre_20110906/publications0_en/pre_20110906.en.pdf";

export const scenarios: Scenario[] = [
  {
    slug: "swiss-franc-2015",
    metaTitle: "Swiss franc floor breaks: replay EUR/CHF, January 2015",
    title: "The day the Swiss franc floor broke: replay EUR/CHF, January 2015",
    short: "The Swiss franc floor breaks",
    description:
      "Replay EUR/CHF from December 2014 through the day the Swiss National Bank dropped its 1.20 floor. Day-by-day reference rates and what a stop could not do.",
    summary: `The Swiss National Bank drops its 1.20 floor and the euro's reference rate against the franc falls ${changeText("EURCHF", "2015-01-14", "2015-01-15", { abs: true, decimals: 1 })} from one day to the next.`,
    pairId: "EURCHF",
    start: "2014-12-01",
    length: 125,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        On 15 January 2015 the Swiss National Bank ended the minimum rate of 1.20 francs per euro that it had held since
        September 2011. The European Central Bank&rsquo;s reference rate for EUR/CHF was {rateText("EURCHF", "2015-01-14")}{" "}
        on 14 January and {rateText("EURCHF", "2015-01-15")} the next day, a fall of{" "}
        {changeText("EURCHF", "2015-01-14", "2015-01-15", { abs: true })}.
      </>
    ),
    keyDates: [
      { date: "2011-09-06", note: "The Swiss National Bank sets a minimum rate of CHF 1.20 per euro." },
      { date: "2015-01-14", note: "The last reference rate before the announcement." },
      { date: "2015-01-15", note: "The SNB discontinues the minimum rate and lowers its sight deposit rate to −0.75%." },
      { date: "2015-01-16", note: "The first full day without the floor." },
      { date: francAfter.low.date, note: "The lowest reference rate of the following weeks." },
      { date: "2015-01-30", note: "The end of the month." },
    ],
    account: (
      <>
        <p>
          The floor was announced on 6 September 2011. The Swiss National Bank said that{" "}
          <Ext href={snb2011}>
            &ldquo;with immediate effect, it will no longer tolerate a EUR/CHF exchange rate below the minimum rate of CHF
            1.20&rdquo;
          </Ext>{" "}
          and that it was &ldquo;prepared to buy foreign currency in unlimited quantities&rdquo;. The reference rate went
          from {rateText("EURCHF", "2011-09-05")} on 5 September to {rateText("EURCHF", "2011-09-06")} on 6 September.
        </p>
        <p>
          For more than three years the rate stayed above that line. Between 6 September 2011 and 14 January 2015 the
          lowest reference rate was {fmtRate(floorYears.low.rate, 4)} on {fmtDate(floorYears.low.date)} and the highest
          was {fmtRate(floorYears.high.rate, 4)} on {fmtDate(floorYears.high.date)}. From the start of December 2014 to
          14 January 2015 it stayed between {fmtRate(floorLastWeeks.low.rate, 4)} and{" "}
          {fmtRate(floorLastWeeks.high.rate, 4)}.
        </p>
        <p>
          On 15 January 2015 the bank announced that it was{" "}
          <Ext href={snb2015}>&ldquo;discontinuing the minimum exchange rate of CHF 1.20 per euro&rdquo;</Ext> and lowering
          the interest rate on sight deposits &ldquo;by 0.5 percentage points, to −0.75%&rdquo;. That day&rsquo;s reference
          rate was {rateText("EURCHF", "2015-01-15")}. The next day&rsquo;s was {rateText("EURCHF", "2015-01-16")}, and
          the lowest of the following weeks was {fmtRate(francAfter.low.rate, 4)} on {fmtDate(francAfter.low.date)}.
        </p>
        <p>
          A reference rate records one moment of the day. It says nothing about the prices at which trades were done in
          the minutes after the announcement, and this page makes no claim about them.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          A stop is an instruction to close at the next price, not a promise of a price. Take a long position opened on
          14 January with 1% of a {fmtMoney(10_000, "USD", 0)} account at risk and a stop 100 pips below the rate: the
          Player sizes it at {fmtNumber(francLong.position.units)} units with a planned loss of{" "}
          {fmtMoney(francLong.position.riskUsd)}. The stop level is {fmtRate(francLong.position.stop, 4)}. The next
          published rate is far below it, so the trade {outcome(francLong)}. One trade, planned to cost 1% of the
          account, costs {francLong.trade ? fmtPct((Math.abs(francLong.trade.pnl) / 10_000) * 100, 1, false) : "far more"} of
          it.
        </p>
        <p>
          The same day explains why regulators later required negative balance protection for retail accounts. With a
          larger position the loss would have been more than the account held. The arithmetic is in{" "}
          <Link href="/guides/leverage-and-margin">leverage and margin</Link>.
        </p>
      </>
    ),
    sources: [
      { label: "Swiss National Bank press release, 15 January 2015: minimum exchange rate discontinued", url: snb2015 },
      { label: "Swiss National Bank press release, 6 September 2011: minimum exchange rate introduced", url: snb2011 },
      ecbSource,
    ],
    related: [
      { href: "/guides/leverage-and-margin", label: "Leverage and margin: what a close-out is" },
      { href: "/pairs/eur-chf", label: "EUR/CHF history since 1999" },
      { href: "/scenarios/brexit-vote-2016", label: "Replay the pound after the Brexit vote" },
    ],
  },
  {
    slug: "brexit-vote-2016",
    metaTitle: "Pound after the Brexit vote: replay GBP/USD, June 2016",
    title: "The pound after the Brexit vote: replay GBP/USD, June 2016",
    short: "The pound after the Brexit vote",
    description:
      "Replay GBP/USD from May 2016 through the EU referendum of 23 June. The pound's daily rates before and after the result, and what the gap did to a stop.",
    summary: `The United Kingdom votes to leave the European Union and the pound falls ${dayMoveText("GBPUSD", "2016-06-24", { abs: true, decimals: 1 })} against the dollar between two daily rates.`,
    pairId: "GBPUSD",
    start: "2016-05-23",
    length: 125,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        The United Kingdom voted to leave the European Union on 23 June 2016. GBP/USD, calculated from the European
        Central Bank&rsquo;s reference rates, was {rateText("GBPUSD", "2016-06-23")} on the day of the vote and{" "}
        {rateText("GBPUSD", "2016-06-24")} the day after, a fall of {dayMoveText("GBPUSD", "2016-06-24", { abs: true })}
        {isLargestDailyMove("GBPUSD", "2016-06-24") ? ". It is the largest one-day move in this pair since the data begins in 1999." : "."}
      </>
    ),
    keyDates: [
      { date: "2016-05-23", note: "The session starts, one month before the vote." },
      { date: "2016-06-23", note: "The referendum is held." },
      { date: "2016-06-24", note: "The result: Leave wins with 51.9%. The Bank of England says it stands ready to provide more than £250bn." },
      { date: "2016-06-27", note: "The first rate of the following week." },
      { date: brexitSession.low.date, note: "The lowest rate of the 125-day session." },
    ],
    account: (
      <>
        <p>
          The <Ext href="https://www.gov.uk/government/topical-events/eu-referendum">referendum</Ext> was held on Thursday
          23 June 2016. Leave won with{" "}
          <Ext href="https://www.bbc.co.uk/news/politics/eu_referendum/results">51.9% of the vote</Ext>, 17,410,742 votes
          against 16,141,241 for Remain, on a turnout of 72.2%.
        </p>
        <p>
          Over the month before the vote the rate went from {rateText("GBPUSD", "2016-05-23")} to{" "}
          {rateText("GBPUSD", "2016-06-23")}
          {range("GBPUSD", "2016-05-23", "2016-06-23").high.date === "2016-06-23" ? ", its highest of that month, on polling day" : ""}.
          The next published rate, on 24 June, was {rateText("GBPUSD", "2016-06-24")}. That morning the Governor of the
          Bank of England said the Bank{" "}
          <Ext href="https://www.bankofengland.co.uk/news/2016/june/statement-from-the-governor-of-the-boe-following-the-eu-referendum-result">
            &ldquo;stands ready to provide more than £250bn of additional funds through its normal facilities&rdquo;
          </Ext>
          .
        </p>
        <p>
          The fall did not end there. The rate on Monday 27 June was {rateText("GBPUSD", "2016-06-27")}, another{" "}
          {dayMoveText("GBPUSD", "2016-06-27", { abs: true })} lower, and the lowest rate of the 125-day session was{" "}
          {fmtRate(brexitSession.low.rate, 4)} on {fmtDate(brexitSession.low.date)}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          The date of the vote was known months ahead. The size of the move was not. A long position opened on 23 June
          with 1% at risk and a stop 100 pips away is {fmtNumber(brexitLong.position.units)} units; the stop sits at{" "}
          {fmtRate(brexitLong.position.stop, 4)}, and the trade {outcome(brexitLong)}.
        </p>
        <p>
          Replay it more than once and try different choices before the vote: no position, a smaller one, a wider stop.
          The Player reports each result in R, the multiple of the loss you planned, which makes sessions comparable.{" "}
          <Link href="/guides/reading-your-session-report">How to read the report</Link>.
        </p>
      </>
    ),
    sources: [
      { label: "GOV.UK: EU referendum (date of the vote)", url: "https://www.gov.uk/government/topical-events/eu-referendum" },
      { label: "BBC News: EU referendum results (vote shares, votes and turnout)", url: "https://www.bbc.co.uk/news/politics/eu_referendum/results" },
      {
        label: "Bank of England: statement from the Governor following the EU referendum result, 24 June 2016",
        url: "https://www.bankofengland.co.uk/news/2016/june/statement-from-the-governor-of-the-boe-following-the-eu-referendum-result",
      },
      ecbSource,
    ],
    related: [
      { href: "/scenarios/pound-mini-budget-2022", label: "Replay the pound and the 2022 mini-budget" },
      { href: "/pairs/gbp-usd", label: "GBP/USD history since 1999" },
      { href: "/guides/risk-reward-and-win-rate", label: "Risk-reward and win rate" },
    ],
  },
  {
    slug: "euro-parity-2022",
    title: "The euro falls to parity: replay EUR/USD, 2022",
    short: "The euro falls to parity",
    description:
      "Replay EUR/USD from May 2022 as the euro fell below one US dollar for the first time in twenty years. Daily reference rates, the low, and the rate decisions.",
    summary: "The euro slides below one US dollar for the first time in twenty years, over months rather than in a day.",
    pairId: "EURUSD",
    start: "2022-05-02",
    length: 250,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        In 2022 the euro fell below one US dollar for the first time in twenty years. The European Central Bank&rsquo;s
        reference rate was {rateText("EURUSD", "2022-05-02")} at the start of May
        {parityDays ? `, was first set below 1.0000 on ${fmtDate(parityDays.first.date)}` : ""} and reached{" "}
        {fmtRate(parityYear.low.rate, 4)} on {fmtDate(parityYear.low.date)}.
      </>
    ),
    keyDates: [
      { date: "2022-05-02", note: "The session starts." },
      { date: "2022-06-15", note: "The Federal Reserve raises its target range to 1.5%-1.75%." },
      { date: "2022-07-12", note: "The euro trades at one dollar during the day." },
      { date: "2022-07-21", note: "The ECB raises its key rates by 50 basis points, its first increase since 2011." },
      { date: "2022-07-27", note: "The Federal Reserve raises its target range to 2.25%-2.5%." },
      ...(parityDays ? [{ date: parityDays.first.date, note: "The first reference rate below 1.0000." }] : []),
      { date: parityYear.low.date, note: "The lowest reference rate of the year." },
      ...(parityDays ? [{ date: parityDays.last.date, note: "The last reference rate below 1.0000." }] : []),
    ],
    account: (
      <>
        <p>
          On 12 July 2022{" "}
          <Ext href="https://www.aljazeera.com/economy/2022/7/12/euro-hits-us-dollar-parity-for-first-time-in-20-years">
            &ldquo;the euro was at a low of $1, its weakest in more than 20 years&rdquo;
          </Ext>
          . The reference rate for that day, set once in the afternoon, was {rateText("EURUSD", "2022-07-12")}, and the
          lowest reference rate of July was {rateText("EURUSD", "2022-07-14")} on 14 July.
        </p>
        <p>
          The two central banks were moving at different speeds. The Federal Reserve raised its target range{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20220615a.htm">
            &ldquo;to 1‑1/2 to 1-3/4 percent&rdquo;
          </Ext>{" "}
          on 15 June and{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20220727a.htm">
            &ldquo;to 2-1/4 to 2-1/2 percent&rdquo;
          </Ext>{" "}
          on 27 July. In between, on 21 July, the ECB{" "}
          <Ext href="https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220721~53e5bdd317.en.html">
            &ldquo;decided to raise the three key ECB interest rates by 50 basis points&rdquo;
          </Ext>
          , its first increase since{" "}
          <Ext href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html">
            July 2011
          </Ext>
          .
        </p>
        {parityDays ? (
          <p>
            The reference rate was below 1.0000 on {parityDays.count} published days, from {fmtDate(parityDays.first.date)}{" "}
            to {fmtDate(parityDays.last.date)}, with the low of {fmtRate(parityYear.low.rate, 4)} on{" "}
            {fmtDate(parityYear.low.date)}.
            {parityBefore ? ` Before 2022, the last reference rate below 1.0000 was on ${fmtDate(parityBefore.date)}.` : ""} The
            year ended at {rateText("EURUSD", "2022-12-30")}.
          </p>
        ) : null}
      </>
    ),
    shows: (
      <>
        <p>
          This is a different kind of practice from a one-day shock. The fall from May to the September low was{" "}
          {changeText("EURUSD", "2022-05-02", parityYear.low.date, { abs: true })} and took almost five months. No single
          day decided it.
        </p>
        <p>
          Play it with a fixed risk per trade and count how many separate trades the move takes, and how many of them
          are stopped out before the direction resumes. Then read the expectancy line of the report rather than the
          final balance. <Link href="/guides/risk-reward-and-win-rate">Risk-reward and win rate</Link> explains why a
          method can lose more often than it wins and still come out ahead, or the reverse.
        </p>
      </>
    ),
    sources: [
      {
        label: "Al Jazeera, 12 July 2022: euro hits US dollar parity for first time in 20 years",
        url: "https://www.aljazeera.com/economy/2022/7/12/euro-hits-us-dollar-parity-for-first-time-in-20-years",
      },
      { label: "Federal Reserve: FOMC statement, 15 June 2022", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20220615a.htm" },
      { label: "Federal Reserve: FOMC statement, 27 July 2022", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20220727a.htm" },
      { label: "ECB: monetary policy decisions, 21 July 2022", url: "https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220721~53e5bdd317.en.html" },
      { label: "ECB: key ECB interest rates (history of changes)", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html" },
      ecbSource,
    ],
    related: [
      { href: "/scenarios/euro-low-2000", label: "Replay the euro's low in 2000" },
      { href: "/pairs/eur-usd", label: "EUR/USD history since 1999" },
      { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery" },
    ],
  },
  {
    slug: "yen-carry-unwind-2024",
    metaTitle: "Yen carry trade unwinds: replay USD/JPY, summer 2024",
    title: "The yen carry trade unwinds: replay USD/JPY, summer 2024",
    short: "The yen carry trade unwinds",
    description:
      "Replay USD/JPY from June 2024 through Japan's interventions, the Bank of Japan's rate rise and 5 August. Day-by-day rates and the same trade from both sides.",
    summary: `Japan intervenes, the Bank of Japan raises its rate, and the dollar falls ${changeText("USDJPY", yenSession.high.date, "2024-08-05", { abs: true, decimals: 1 })} against the yen between early July and 5 August 2024.`,
    pairId: "USDJPY",
    start: "2024-06-03",
    length: 125,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        USD/JPY, calculated from the European Central Bank&rsquo;s reference rates, peaked at{" "}
        {fmtRate(yenSession.high.rate, 2)} on {fmtDate(yenSession.high.date)}. On 5 August it was{" "}
        {rateText("USDJPY", "2024-08-05")}, {changeText("USDJPY", yenSession.high.date, "2024-08-05", { abs: true })}{" "}
        lower, after Japan sold dollars for yen and the Bank of Japan raised its policy rate.
      </>
    ),
    keyDates: [
      { date: yenSession.high.date, note: "The highest rate of the session." },
      { date: "2024-07-11", note: "Japan's Ministry of Finance sells dollars and buys ¥3,167.8 billion." },
      { date: "2024-07-12", note: "A second intervention, of ¥2,367.0 billion." },
      { date: "2024-07-31", note: "The Bank of Japan raises its policy rate to around 0.25%." },
      { date: "2024-08-05", note: "The Nikkei 225 falls 12.4% in a day." },
      { date: "2024-08-06", note: "The following day." },
      { date: yenSession.low.date, note: "The lowest rate of the session." },
    ],
    account: (
      <>
        <p>
          A carry trade borrows a currency with a low interest rate to hold one with a higher rate. The Bank for
          International Settlements titled its account of these weeks{" "}
          <Ext href="https://www.bis.org/publ/bisbull90.htm">
            &ldquo;The market turbulence and carry trade unwind of August 2024&rdquo;
          </Ext>
          .
        </p>
        <p>
          Japan&rsquo;s Ministry of Finance reports that it{" "}
          <Ext href="https://www.mof.go.jp/english/policy/international_policy/reference/feio/quarter/2024_3Qe.html">
            sold US dollars and bought yen
          </Ext>{" "}
          twice in July 2024: ¥3,167.8 billion on 11 July and ¥2,367.0 billion on 12 July. The rate was{" "}
          {rateText("USDJPY", "2024-07-11")} on the first of those days and {rateText("USDJPY", "2024-07-12")} on the
          second.
        </p>
        <p>
          On 31 July the Bank of Japan decided to{" "}
          <Ext href="https://www.boj.or.jp/en/mopo/mpmdeci/mpr_2024/k240731a.pdf">
            &ldquo;encourage the uncollateralized overnight call rate to remain at around 0.25 percent&rdquo;
          </Ext>
          . The rate that day was {rateText("USDJPY", "2024-07-31")}, {dayMoveText("USDJPY", "2024-07-31", { abs: true })}{" "}
          below the day before.
        </p>
        <p>
          On Monday 5 August the Nikkei 225 fell 12.4%,{" "}
          <Ext href="https://www.cnbc.com/2024/08/05/asia-markets.html">
            &ldquo;the worst day for the index since the &rsquo;Black Monday&rsquo; of 1987&rdquo;
          </Ext>
          . USD/JPY was {rateText("USDJPY", "2024-08-05")}, down {dayMoveText("USDJPY", "2024-08-05", { abs: true })} on
          the day, and {rateText("USDJPY", "2024-08-06")} the day after. The lowest rate of the session came later, at{" "}
          {fmtRate(yenSession.low.rate, 2)} on {fmtDate(yenSession.low.date)}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          The same day, the same size of stop, two directions. A short opened on 11 July with 1% at risk, a stop 200 pips
          away and a target at twice that distance is {fmtNumber(yenShort.position.units)} units, and it{" "}
          {outcome(yenShort)}
          {yenShort.days ? ` after ${yenShort.days} trading days` : ""}. The mirror-image long, opened at the same rate
          with the same stop and target, {outcome(yenLong)}.
        </p>
        <p>
          Nobody knew on 11 July which of the two it would be. What the replay can show is how each plan behaves once the
          move starts: the short reaches its target at a rate beyond the level, so it earns more than 2R, and
          the long is stopped at a rate beyond its stop, so it loses more than 1R. Both come from the Player&rsquo;s rule
          of closing at the day&rsquo;s published rate. <Link href="/methodology">How the Player works</Link>.
        </p>
      </>
    ),
    sources: [
      {
        label: "Ministry of Finance Japan: foreign exchange intervention operations, July to September 2024",
        url: "https://www.mof.go.jp/english/policy/international_policy/reference/feio/quarter/2024_3Qe.html",
      },
      { label: "Bank of Japan: change in the guideline for money market operations, 31 July 2024", url: "https://www.boj.or.jp/en/mopo/mpmdeci/mpr_2024/k240731a.pdf" },
      { label: "CNBC, 5 August 2024: Japan's Nikkei 225 falls 12.4%", url: "https://www.cnbc.com/2024/08/05/asia-markets.html" },
      { label: "BIS Bulletin 90: The market turbulence and carry trade unwind of August 2024", url: "https://www.bis.org/publ/bisbull90.htm" },
      ecbSource,
    ],
    related: [
      { href: "/pairs/usd-jpy", label: "USD/JPY history since 1999" },
      { href: "/guides/pips-and-pip-value", label: "What a pip is worth on a yen pair" },
      { href: "/scenarios/dash-for-dollars-2020", label: "Replay the dash for dollars of March 2020" },
    ],
  },
  {
    slug: "financial-crisis-2008",
    metaTitle: "The 2008 financial crisis: replay EUR/USD day by day",
    title: "The 2008 financial crisis: replay EUR/USD from its July high",
    short: "The 2008 financial crisis",
    description:
      "Replay EUR/USD from July 2008: the euro's high, the Lehman Brothers bankruptcy, the coordinated rate cuts, and the fall to the October low. Day-by-day rates.",
    summary: `From the euro's high in July 2008 to a rate ${changeText("EURUSD", crisis.high.date, crisis.low.date, { abs: true, decimals: 1 })} lower in late October, through the Lehman Brothers bankruptcy.`,
    pairId: "EURUSD",
    start: "2008-07-01",
    length: 250,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        EUR/USD reached {fmtRate(crisis.high.rate, 4)} on {fmtDate(crisis.high.date)}
        {isHighestRate("EURUSD", crisis.high.date) ? ", the highest reference rate in the data" : ""}. By{" "}
        {fmtDate(crisis.low.date)} it was {fmtRate(crisis.low.rate, 4)},{" "}
        {changeText("EURUSD", crisis.high.date, crisis.low.date, { abs: true })} lower, with the bankruptcy of Lehman
        Brothers in between.
      </>
    ),
    keyDates: [
      { date: crisis.high.date, note: "The highest rate of the session." },
      { date: "2008-09-15", note: "Lehman Brothers Holdings files for bankruptcy protection." },
      { date: "2008-10-08", note: "Six central banks cut interest rates together." },
      { date: crisis.low.date, note: "The lowest rate of 2008." },
      { date: "2008-12-17", note: "The first rate after the Federal Reserve sets a target range of 0% to 0.25%." },
      { date: "2008-12-18", note: "A second large rise." },
      { date: "2008-12-19", note: "The fall that follows." },
    ],
    account: (
      <>
        <p>
          Lehman Brothers Holdings{" "}
          <Ext href="https://www.sec.gov/Archives/edgar/data/806085/000110465908059632/a08-22764_4ex99d2.htm">
            filed under Chapter 11
          </Ext>{" "}
          on 15 September 2008. The reference rate that day was {rateText("EURUSD", "2008-09-15")}, already{" "}
          {changeText("EURUSD", crisis.high.date, "2008-09-15", { abs: true })} below the July high.
        </p>
        <p>
          On 8 October{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20081008a.htm">
            &ldquo;the Bank of Canada, the Bank of England, the European Central Bank, the Federal Reserve, Sveriges
            Riksbank, and the Swiss National Bank&rdquo;
          </Ext>{" "}
          announced reductions in policy interest rates on the same day. The Federal Reserve cut its target by 50 basis
          points to 1.5%, and the ECB&rsquo;s main rate was{" "}
          <Ext href="https://www.ecb.europa.eu/press/pr/date/2008/html/pr081008.en.html">
            &ldquo;reduced by 50 basis points to 3.75%&rdquo;
          </Ext>
          . The euro kept falling, to {fmtRate(crisis.low.rate, 4)} on {fmtDate(crisis.low.date)}.
        </p>
        <p>
          On 16 December the Federal Open Market Committee{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm">
            &ldquo;decided today to establish a target range for the federal funds rate of 0 to 1/4 percent&rdquo;
          </Ext>
          . The next two reference rates were {dayMoveText("EURUSD", "2008-12-17", { abs: true })} and{" "}
          {dayMoveText("EURUSD", "2008-12-18", { abs: true })} higher than the day before, and the one after that was{" "}
          {dayMoveText("EURUSD", "2008-12-19", { abs: true })} lower
          {isLargestDailyMove("EURUSD", "2008-12-19") ? ", the largest one-day move in this pair in the data" : ""}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          The size of an ordinary day changed. In the first half of 2008 the reference rate moved by an average of{" "}
          {fmtNumber(calmPips, 0)} pips from one day to the next. From 15 September to the end of the year the average
          was {fmtNumber(stormPips, 0)} pips.
        </p>
        <p>
          A stop distance that suited July was inside a normal day&rsquo;s movement by October. The Player&rsquo;s
          suggested stop, which is twice the average daily change of the previous 20 days, is {stopJuly2008} pips on 1
          July 2008 and {stopOct2008} pips on {fmtDate(crisis.low.date)}. Because position size is worked out from the
          stop, the wider stop means a smaller position for the same risk.{" "}
          <Link href="/guides/position-sizing-one-percent-rule">The sizing arithmetic</Link>.
        </p>
      </>
    ),
    sources: [
      {
        label: "Lehman Brothers Holdings Inc. press release filed with the SEC, 15 September 2008",
        url: "https://www.sec.gov/Archives/edgar/data/806085/000110465908059632/a08-22764_4ex99d2.htm",
      },
      { label: "Federal Reserve: coordinated rate reduction, 8 October 2008", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20081008a.htm" },
      { label: "ECB: monetary policy decisions, 8 October 2008", url: "https://www.ecb.europa.eu/press/pr/date/2008/html/pr081008.en.html" },
      { label: "Federal Reserve: FOMC statement, 16 December 2008", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm" },
      ecbSource,
    ],
    related: [
      { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out" },
      { href: "/pairs/eur-usd", label: "EUR/USD history since 1999" },
      { href: "/scenarios/dash-for-dollars-2020", label: "Replay the dash for dollars of March 2020" },
    ],
  },
  {
    slug: "euro-low-2000",
    metaTitle: "The euro's low in 2000: replay EUR/USD day by day",
    title: "The euro's low in 2000: replay EUR/USD and the central bank interventions",
    short: "The euro's low in 2000",
    description:
      "Replay EUR/USD from August 2000: the joint intervention of 22 September, the euro's lowest reference rate on 26 October, and the ECB's November interventions.",
    summary: `Central banks buy euros together on 22 September 2000. The reference rate jumps ${dayMoveText("EURUSD", "2000-09-22", { abs: true, decimals: 1 })} in a day, then falls further.`,
    pairId: "EURUSD",
    start: "2000-08-01",
    length: 250,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        The euro&rsquo;s first reference rate, on 4 January 1999, was {rateText("EURUSD", "1999-01-04")} US dollars. On 26
        October 2000 it was {rateText("EURUSD", "2000-10-26")}
        {isLowestRate("EURUSD", "2000-10-26") ? ", the lowest in the data" : ""}:{" "}
        {changeText("EURUSD", "1999-01-04", "2000-10-26", { abs: true })} lower. A month earlier the European Central
        Bank, with the United States and Japan, had bought euros to support it.
      </>
    ),
    keyDates: [
      { date: "2000-09-21", note: "The last rate before the intervention." },
      { date: "2000-09-22", note: "The ECB, the United States and Japan intervene together." },
      { date: "2000-10-26", note: "The lowest reference rate." },
      { date: "2000-11-03", note: "The ECB intervenes again." },
      { date: "2000-11-06", note: "A further intervention." },
      { date: "2000-11-09", note: "A further intervention." },
      { date: "2001-01-05", note: "Ten weeks after the low." },
    ],
    account: (
      <>
        <p>
          On 22 September 2000 the ECB announced that{" "}
          <Ext href="https://www.ecb.europa.eu/press/pr/date/2000/html/pr000922.en.html">
            &ldquo;on the initiative of the European Central Bank, the monetary authorities of the United States and Japan
            joined with the European Central Bank in concerted intervention in exchange markets&rdquo;
          </Ext>
          . The <Ext href="https://www.ecb.europa.eu/pub/pdf/annrep/ar2000en.pdf">ECB&rsquo;s Annual Report for 2000</Ext>{" "}
          adds that Canada and the United Kingdom took part and that it was the ECB&rsquo;s first intervention since the
          euro was introduced.
        </p>
        <p>
          The reference rate went from {rateText("EURUSD", "2000-09-21")} on 21 September to{" "}
          {rateText("EURUSD", "2000-09-22")} on 22 September, a rise of {dayMoveText("EURUSD", "2000-09-22", { abs: true })}
          {isLargestDailyRise("EURUSD", "2000-09-22") ? ", the largest one-day rise in this pair in the data" : ""}. It
          did not hold. By 26 October the rate was {rateText("EURUSD", "2000-10-26")}, lower than before the
          intervention.
        </p>
        <p>
          On 3 November the bank said{" "}
          <Ext href="https://www.ecb.europa.eu/press/pr/date/2000/html/pr001103.en.html">
            &ldquo;The ECB has intervened today in the foreign exchange market&rdquo;
          </Ext>
          , and the Annual Report records further interventions on 6 and 9 November. The reference rates on those three
          days were {rateText("EURUSD", "2000-11-03")}, {rateText("EURUSD", "2000-11-06")} and{" "}
          {rateText("EURUSD", "2000-11-09")}. On 5 January 2001 the rate was {rateText("EURUSD", "2001-01-05")}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          An intervention is announced after it has begun, so the move sits between two daily rates. A short position
          opened on 21 September with 1% at risk and a stop 100 pips above the rate is{" "}
          {fmtNumber(euroShort.position.units)} units, and it {outcome(euroShort)}.
        </p>
        <p>
          The weeks after are the more useful practice. The fall resumed for a month, to the rate of 26 October
          {isLowestRate("EURUSD", "2000-10-26") ? ", and the reference rate has not been that low since" : ""}. Play the
          session blind, with the dates hidden, and see whether your decisions around the
          jump differ when you do not know what it was. Blind mode is the checkbox beside the start date.
        </p>
      </>
    ),
    sources: [
      { label: "ECB press release, 22 September 2000: concerted intervention", url: "https://www.ecb.europa.eu/press/pr/date/2000/html/pr000922.en.html" },
      { label: "ECB press release, 3 November 2000: intervention in the foreign exchange market", url: "https://www.ecb.europa.eu/press/pr/date/2000/html/pr001103.en.html" },
      { label: "ECB Annual Report 2000", url: "https://www.ecb.europa.eu/pub/pdf/annrep/ar2000en.pdf" },
      ecbSource,
    ],
    related: [
      { href: "/scenarios/euro-parity-2022", label: "Replay the euro's fall to parity in 2022" },
      { href: "/pairs/eur-usd", label: "EUR/USD history since 1999" },
      { href: "/guides/what-is-bar-replay", label: "What bar replay is and how to practise with it" },
    ],
  },
  {
    slug: "dash-for-dollars-2020",
    title: "The dash for dollars: replay AUD/USD, March 2020",
    short: "The dash for dollars, March 2020",
    description:
      "Replay AUD/USD from February 2020 through the pandemic declaration and the Federal Reserve's dollar swap lines. The fall to the March low and the recovery.",
    summary: `The Australian dollar falls ${changeText("AUDUSD", "2020-02-03", "2020-03-19", { abs: true, decimals: 1 })} against the US dollar between early February and 19 March 2020, then recovers.`,
    pairId: "AUDUSD",
    start: "2020-02-03",
    length: 125,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        AUD/USD, calculated from the European Central Bank&rsquo;s reference rates, was {rateText("AUDUSD", "2020-02-03")}{" "}
        at the start of February 2020 and {rateText("AUDUSD", "2020-03-19")} on 19 March,{" "}
        {changeText("AUDUSD", "2020-02-03", "2020-03-19", { abs: true })} lower
        {audLowBefore ? ` and the lowest since ${fmtDate(audLowBefore.date)}` : ""}. That day the Federal Reserve opened
        dollar swap lines with nine more central banks, the Reserve Bank of Australia among them.
      </>
    ),
    keyDates: [
      { date: "2020-02-03", note: "The session starts." },
      { date: "2020-03-11", note: "The World Health Organization characterises COVID-19 as a pandemic." },
      { date: "2020-03-16", note: "The first rate after six central banks lower the cost of dollar swap lines." },
      { date: "2020-03-19", note: "The low. The Federal Reserve opens swap lines with nine more central banks." },
      { date: "2020-03-31", note: "The end of the month." },
      ...(audBack ? [{ date: audBack.date, note: "The first rate above the level of 3 February." }] : []),
    ],
    account: (
      <>
        <p>
          On 11 March 2020 the Director-General of the World Health Organization said that{" "}
          <Ext href="https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020">
            &ldquo;COVID-19 can be characterized as a pandemic&rdquo;
          </Ext>
          . AUD/USD was {rateText("AUDUSD", "2020-03-11")} that day.
        </p>
        <p>
          On Sunday 15 March the Federal Reserve and five other central banks announced{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315c.htm">coordinated action</Ext>{" "}
          that lowered the pricing of their US dollar swap arrangements by 25 basis points. The next published rate, on
          16 March, was {rateText("AUDUSD", "2020-03-16")}, {dayMoveText("AUDUSD", "2020-03-16", { abs: true })} lower.
        </p>
        <p>
          On 19 March the Federal Reserve{" "}
          <Ext href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20200319b.htm">
            established temporary swap lines
          </Ext>{" "}
          with nine more central banks, including the Reserve Bank of Australia, for up to $60 billion or $30 billion
          each. Its statement says the facilities &ldquo;are designed to help lessen strains in global U.S. dollar funding
          markets&rdquo;. The same pressure showed in other pairs: EUR/USD fell{" "}
          {changeText("EURUSD", "2020-03-09", "2020-03-20", { abs: true })} between 9 and 20 March.
        </p>
        <p>
          The low of {rateText("AUDUSD", "2020-03-19")} on 19 March was the turning point of the session.
          {audBack ? ` The rate was back above its level of 3 February on ${fmtDate(audBack.date)},` : ""} and it ended
          2020 at {rateText("AUDUSD", "2020-12-31")}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          A fall and a full recovery inside one session test two different decisions: when to stop being wrong, and
          whether to come back. A trader who was short into the low and stayed short gave the gain back within weeks; one
          who was stopped out on the way down and did not return missed the recovery.
        </p>
        <p>
          The report&rsquo;s &ldquo;time in the market&rdquo; and &ldquo;largest drawdown&rdquo; lines are the ones to read
          after this session. <Link href="/guides/drawdown-and-recovery">Drawdown and recovery</Link> explains why a loss
          of a given size needs a larger gain to undo.
        </p>
      </>
    ),
    sources: [
      {
        label: "WHO Director-General's opening remarks, 11 March 2020",
        url: "https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020",
      },
      { label: "Federal Reserve: coordinated central bank action on dollar liquidity, 15 March 2020", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315c.htm" },
      { label: "Federal Reserve: temporary dollar liquidity arrangements with nine central banks, 19 March 2020", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20200319b.htm" },
      ecbSource,
    ],
    related: [
      { href: "/pairs/aud-usd", label: "AUD/USD history since 1999" },
      { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery" },
      { href: "/scenarios/financial-crisis-2008", label: "Replay the 2008 financial crisis" },
    ],
  },
  {
    slug: "pound-mini-budget-2022",
    metaTitle: "Pound and the mini-budget: replay GBP/USD, autumn 2022",
    title: "The pound and the mini-budget: replay GBP/USD, September 2022",
    short: "The pound and the mini-budget",
    description:
      "Replay GBP/USD from August 2022 through the Growth Plan of 23 September and the Bank of England's gilt purchases, and see what daily data misses.",
    summary: `The UK's Growth Plan of 23 September 2022, and the pound's fall to ${rateText("GBPUSD", "2022-09-28")} dollars five days later.`,
    pairId: "GBPUSD",
    start: "2022-08-01",
    length: 125,
    published: "2026-12-07",
    updated: "2026-12-07",
    lead: (
      <>
        On 23 September 2022 the UK government announced its Growth Plan. GBP/USD, calculated from the European Central
        Bank&rsquo;s reference rates, went from {rateText("GBPUSD", "2022-09-22")} the day before to{" "}
        {rateText("GBPUSD", "2022-09-28")} on 28 September
        {isLowestRate("GBPUSD", "2022-09-28") ? ", the lowest daily rate for the pair in the data" : ""}.
      </>
    ),
    keyDates: [
      { date: "2022-09-22", note: "The last rate before the announcement." },
      { date: "2022-09-23", note: "The Growth Plan 2022 is delivered to Parliament." },
      { date: "2022-09-26", note: "Sterling trades at a record low of $1.0327 during Asian hours." },
      { date: "2022-09-28", note: "The Bank of England announces temporary purchases of long-dated government bonds." },
      { date: "2022-09-29", note: "The following day." },
      ...(poundBack ? [{ date: poundBack.date, note: "The first rate above the level of 22 September." }] : []),
    ],
    account: (
      <>
        <p>
          The <Ext href="https://www.gov.uk/government/publications/the-growth-plan-2022-documents">Growth Plan 2022</Ext>{" "}
          was delivered on Friday 23 September. The rate that day was {rateText("GBPUSD", "2022-09-23")},{" "}
          {dayMoveText("GBPUSD", "2022-09-23", { abs: true })} below the day before.
        </p>
        <p>
          When trading reopened on Monday 26 September, Reuters reported that sterling fell{" "}
          <Ext href="https://finance.yahoo.com/news/forex-sterling-crumbles-record-low-055245681.html">
            &ldquo;as much as 4.9% to an all-time nadir of $1.0327&rdquo;
          </Ext>
          . The rate calculated from that afternoon&rsquo;s reference rates was {rateText("GBPUSD", "2022-09-26")}. The
          record low happened hours earlier and does not appear in daily data at all.
        </p>
        <p>
          On 28 September the Bank of England announced that{" "}
          <Ext href="https://www.bankofengland.co.uk/news/2022/september/bank-of-england-announces-gilt-market-operation">
            &ldquo;the Bank will carry out temporary purchases of long-dated UK government bonds from 28 September&rdquo;
          </Ext>
          . That day&rsquo;s rate, {rateText("GBPUSD", "2022-09-28")}, was the low of the session, and the next
          day&rsquo;s was {rateText("GBPUSD", "2022-09-29")}.
          {poundBack ? ` The rate was back above its level of 22 September on ${fmtDate(poundBack.date)}.` : ""} The year
          ended at {rateText("GBPUSD", "2022-12-30")}.
        </p>
      </>
    ),
    shows: (
      <>
        <p>
          This episode marks the limit of a daily simulator. The lowest price of the week was reached and left between
          two reference rates, so a session played here never sees it. A position held through 26 September is valued at{" "}
          {rateText("GBPUSD", "2022-09-26")}, not at $1.0327, and a long position&rsquo;s stop placed between those two
          levels is not triggered in the Player, although the market traded through it.
        </p>
        <p>
          To practise on what happened inside those days you need intraday data, which this site does not have.{" "}
          <Link href="/guides/forex-replay-tools-compared">Replay tools compared</Link> lists the tools that do, and{" "}
          <Link href="/methodology">how the Player works</Link> sets out everything a single daily rate leaves out.
        </p>
      </>
    ),
    sources: [
      { label: "GOV.UK: The Growth Plan 2022", url: "https://www.gov.uk/government/publications/the-growth-plan-2022-documents" },
      { label: "Reuters, 26 September 2022: sterling crumbles to record low", url: "https://finance.yahoo.com/news/forex-sterling-crumbles-record-low-055245681.html" },
      {
        label: "Bank of England: gilt market operation, 28 September 2022",
        url: "https://www.bankofengland.co.uk/news/2022/september/bank-of-england-announces-gilt-market-operation",
      },
      ecbSource,
    ],
    related: [
      { href: "/scenarios/brexit-vote-2016", label: "Replay the pound after the Brexit vote" },
      { href: "/pairs/gbp-usd", label: "GBP/USD history since 1999" },
      { href: "/guides/forex-replay-tools-compared", label: "Replay tools compared" },
    ],
  },
];

// next.config.ts reads slugs.json to send unknown addresses to a 404. Fail the build if it drifts.
if ([...slugs.scenarios].sort().join() !== scenarios.map((s) => s.slug).sort().join()) {
  throw new Error("src/data/slugs.json does not list the same scenarios as src/data/scenarios.tsx");
}

export function scenarioBySlug(slug: string): Scenario | undefined {
  return scenarios.find((s) => s.slug === slug);
}

export function scenarioPath(scenario: Pick<Scenario, "slug">): string {
  return `/scenarios/${scenario.slug}`;
}
