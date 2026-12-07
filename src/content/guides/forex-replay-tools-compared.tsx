import Link from "next/link";
import { AffiliateLink } from "@/components/AffiliateLink";
import { Ext } from "@/components/ui";
import { affiliates } from "@/data/affiliates";
import { pairs } from "@/data/pairs";
import { fmtDate, fmtNumber } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import type { Guide } from "./types";

// The date each vendor's page was read. Vendor facts below repeat those pages and nothing else.
const checked = fmtDate(affiliates["forex-tester"].verified);

const sources = {
  fxReplayPricing: "https://fxreplay.com/pricing",
  forexTesterFree: "https://forextester.com/free-plan/",
  tradingviewPricing: "https://www.tradingview.com/pricing/",
  tradesviz: "https://www.tradesviz.com/tradingsimulator-features/",
  mt5: "https://www.metatrader5.com/en/automated-trading/strategy-tester",
  luxalgo: "https://www.luxalgo.com/features/replay/",
};

export const guide: Guide = {
  slug: "forex-replay-tools-compared",
  title: "Forex replay and backtesting tools compared",
  description:
    "What Forex Player, FX Replay, Forex Tester Online, TradingView, LuxAlgo, TradesViz and MetaTrader 5 offer for replay, and what each free tier allows.",
  summary: "Seven replay and backtesting tools side by side: what each is, whether it needs an account, and what its free tier allows in the vendor's own words.",
  topic: "practice",
  published: "2026-12-07",
  updated: "2026-12-07",
  affiliate: true,
  lead: (
    <>
      Which replay tool fits depends on the size of bar you trade and on what you are willing to sign up for. For
      decisions that play out over days, Forex Player needs no account and costs nothing, but it has one rate a day and
      nothing finer. For anything shorter than a day you need a charting or backtesting product, and each one limits its free
      tier in a different way. This page repeats what each vendor&rsquo;s own page said on {checked}.
    </>
  ),
  keyPoints: [
    <>
      Forex Player is free and needs no account. Its limit is the data: one European Central Bank reference rate per pair
      per day, so no intraday prices and no candlesticks.
    </>,
    <>
      FX Replay&rsquo;s free plan, as its pricing page said on {checked}: &ldquo;2 backtesting sessions&rdquo;, &ldquo;1
      indicator&rdquo; and 50 trades per session, after signing up.
    </>,
    <>
      Forex Tester Online&rsquo;s free plan needs a sign-up and is described as &ldquo;No credit card. No trial
      clock.&rdquo;, with 100 days and 100 trades per project and 3 active projects.
    </>,
    <>
      TradingView lists &ldquo;Trading in bar replay&rdquo; as included on every plan. Its Basic plan does not include
      minute-by-minute history.
    </>,
    <>MetaTrader 5&rsquo;s Strategy Tester is built for testing automated trading robots, not for trading a replay by hand.</>,
  ],
  sections: [
    {
      id: "which-fits",
      title: "Which replay tool fits which need?",
      body: (
        <>
          <p>Start from what you want to practise.</p>
          <ul>
            <li>
              <strong>Trying replay now, with nothing to sign up for.</strong> <Link href="/">Forex Player</Link>, on
              daily rates. The guest demo of <Ext href={sources.tradesviz}>TradesViz</Ext> also needs no sign-up, but it
              runs on S&amp;P futures or one Indian stock, not on currencies.
            </li>
            <li>
              <strong>Practising on charts finer than a day.</strong> Forex Player cannot do this. The products to look
              at are <AffiliateLink id="fx-replay" />, <AffiliateLink id="forex-tester" />,{" "}
              <AffiliateLink id="tradingview" /> and <Ext href={sources.luxalgo}>LuxAlgo&rsquo;s replay</Ext>. Each asks
              for an account. Before choosing, check on the vendor&rsquo;s own page which timeframes and how much history
              a plan includes.
            </li>
            <li>
              <strong>Replay on the charts you already use.</strong> If you chart on TradingView, trading in bar replay
              is part of every plan.
            </li>
            <li>
              <strong>Paying once instead of subscribing.</strong> Forex Tester sells a desktop version for Windows under
              a one-time licence.
            </li>
            <li>
              <strong>Testing an automated strategy.</strong> That is a different job from replay, and it is what the{" "}
              <Ext href={sources.mt5}>MetaTrader 5 Strategy Tester</Ext> is for.
            </li>
          </ul>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Replay and backtesting tools: what each is and what its free tier allows, as stated by the vendor on {checked}</caption>
              <thead>
                <tr>
                  <th scope="col">Tool</th>
                  <th scope="col">What it is</th>
                  <th scope="col">Starting without paying, as the vendor states it</th>
                  <th scope="col">Where to check</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Forex Player</th>
                  <td>Replay of daily reference rates in the browser</td>
                  <td>No account. All {pairs.length} pairs and the whole history are free</td>
                  <td>
                    <Link href="/methodology">How the Player works</Link>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <AffiliateLink id="forex-tester" />
                  </th>
                  <td>Web app. A desktop version for Windows is sold under a one-time licence</td>
                  <td>Sign-up needed. &ldquo;No credit card. No trial clock.&rdquo; 100 days and 100 trades per project, 3 active projects</td>
                  <td>
                    <Ext href={sources.forexTesterFree}>Free plan page</Ext>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <AffiliateLink id="fx-replay" />
                  </th>
                  <td>Backtesting and replay in the browser</td>
                  <td>Sign-up needed. &ldquo;2 backtesting sessions&rdquo;, &ldquo;1 indicator&rdquo;, 50 trades per session</td>
                  <td>
                    <Ext href={sources.fxReplayPricing}>Pricing page</Ext>
                  </td>
                </tr>
                <tr>
                  <th scope="row">LuxAlgo replay</th>
                  <td>Replay on LuxAlgo&rsquo;s charts</td>
                  <td>A free account is needed. Free charts are capped at 5,000 historical bars</td>
                  <td>
                    <Ext href={sources.luxalgo}>Replay feature page</Ext>
                  </td>
                </tr>
                <tr>
                  <th scope="row">MetaTrader 5 Strategy Tester</th>
                  <td>Tester for automated trading robots</td>
                  <td>Its own pages do not describe trading a replay by hand</td>
                  <td>
                    <Ext href={sources.mt5}>Strategy Tester page</Ext>
                  </td>
                </tr>
                <tr>
                  <th scope="row">TradesViz</th>
                  <td>Trading simulator</td>
                  <td>
                    Guest demo with &ldquo;No signup required&rdquo;, on S&amp;P futures or one Indian stock. The free Daily
                    Drill needs a free account. Any symbol on any date needs the Platinum plan
                  </td>
                  <td>
                    <Ext href={sources.tradesviz}>Simulator features page</Ext>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <AffiliateLink id="tradingview" />
                  </th>
                  <td>Charting platform with bar replay</td>
                  <td>
                    &ldquo;Trading in bar replay: Included&rdquo; on all plans. On the Basic plan, &ldquo;Historical data by
                    the minute: Not included&rdquo;; daily and longer timeframes are all available
                  </td>
                  <td>
                    <Ext href={sources.tradingviewPricing}>Pricing page</Ext>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "method",
      title: "How were these compared?",
      body: (
        <>
          <p>
            By reading each vendor&rsquo;s own pages on {checked} and writing down what they state. Nothing on this page
            is a test result, and no product here has been scored or ranked. After Forex Player the tools are listed in
            alphabetical order.
          </p>
          <p>Four questions decided what was written down:</p>
          <ol>
            <li>
              <strong>How fine is the data?</strong> A tool can only replay the bars it has. This is the first thing to
              check against the way you trade.
            </li>
            <li>
              <strong>Is an account needed?</strong> Some tools start at once, others after a sign-up.
            </li>
            <li>
              <strong>What does the free tier allow?</strong> Limits are quoted in the vendor&rsquo;s words where the
              page gave them.
            </li>
            <li>
              <strong>What does it run on?</strong> A browser, or software to install.
            </li>
          </ol>
          <p>
            Where a vendor&rsquo;s page did not answer one of these, the table says nothing instead of guessing. Prices
            are left out on purpose, because they change: each row links to the page that carries them. Plans change
            too, so treat the limits above as a snapshot and confirm them at the link.
          </p>
          <p>
            The links to Forex Tester, FX Replay and TradingView may be affiliate links. The links to LuxAlgo, MetaTrader
            5 and TradesViz are plain links.
          </p>
        </>
      ),
    },
    {
      id: "free-tiers",
      title: "What does each free tier allow?",
      body: (
        <>
          <h3>Forex Tester Online</h3>
          <p>
            <AffiliateLink id="forex-tester" /> is a web app. Its <Ext href={sources.forexTesterFree}>free plan</Ext>{" "}
            needs a sign-up and is described as &ldquo;No credit card. No trial clock.&rdquo; The stated limits are 100
            days and 100 trades per project, with 3 active projects. Forex Tester also sells a desktop version for
            Windows under a one-time licence.
          </p>
          <h3>FX Replay</h3>
          <p>
            <AffiliateLink id="fx-replay" /> runs in the browser and requires a sign-up. Its{" "}
            <Ext href={sources.fxReplayPricing}>pricing page</Ext> lists the free plan as &ldquo;2 backtesting
            sessions&rdquo; and &ldquo;1 indicator&rdquo;, with 50 trades per session.
          </p>
          <h3>LuxAlgo replay</h3>
          <p>
            <Ext href={sources.luxalgo}>LuxAlgo&rsquo;s replay feature</Ext> needs a free account. Its free charts are
            capped at 5,000 historical bars, so how far back you can go depends on the timeframe you choose.
          </p>
          <h3>TradesViz</h3>
          <p>
            The <Ext href={sources.tradesviz}>TradesViz simulator</Ext> has a guest demo with &ldquo;No signup
            required&rdquo;, limited to S&amp;P futures or one Indian stock. Its free Daily Drill needs a free account,
            and replaying any symbol on any date needs the Platinum plan.
          </p>
          <h3>TradingView</h3>
          <p>
            <AffiliateLink id="tradingview" /> lists &ldquo;Trading in bar replay: Included&rdquo; on all plans on its{" "}
            <Ext href={sources.tradingviewPricing}>pricing page</Ext>. The Basic plan shows &ldquo;Historical data by the
            minute: Not included&rdquo;, while daily and longer timeframes are all available.
          </p>
        </>
      ),
    },
    {
      id: "forex-player",
      title: "What can Forex Player do, and what can it not?",
      body: (
        <>
          <p>
            <Link href="/">The Player</Link> replays daily exchange rates for {pairs.length} currency pairs, up to{" "}
            {fmtNumber(dataset.days)} days each, between {fmtDate(dataset.firstDate)} and {fmtDate(dataset.lastDate)}. It sizes each paper trade
            from the risk and stop you enter, applies a leverage limit and a margin close-out, and ends each session with
            a report. It is free, it asks for no account, and it keeps your last sessions in your own browser.
          </p>
          <p>Its limits are the limits of its data, the European Central Bank&rsquo;s reference rates:</p>
          <ul>
            <li>One rate per pair per day. There are no intraday prices, so nothing shorter than a day can be practised.</li>
            <li>No highs or lows, so the chart is a line and there are no candlesticks.</li>
            <li>
              Reference rates are published for information. They are not prices anyone could have traded at, and the
              spread the Player applies is an assumption you can change.
            </li>
            <li>A stop or target is checked once a day and filled at that day&rsquo;s rate, not at its level.</li>
            <li>{pairs.length} pairs, one position at a time, a US dollar account, and no financing charges.</li>
          </ul>
          <p>
            The rules are written out on <Link href="/methodology">how the Player works</Link>. If those limits rule it
            out for what you want to practise, one of the products above is the place to look.{" "}
            <Link href="/guides/what-is-bar-replay">What bar replay is and how to practise with it</Link> describes a
            session that works in any of them.
          </p>
        </>
      ),
    },
    {
      id: "automated",
      title: "What if I want to test an automated strategy?",
      body: (
        <>
          <p>
            Then you want a strategy tester, not replay. The <Ext href={sources.mt5}>MetaTrader 5 Strategy Tester</Ext>{" "}
            is built for testing trading robots: a program places the trades and the tester reports the result. Its own
            pages do not describe trading by hand in its visual mode, so it is not listed here as a replay tool.
          </p>
        </>
      ),
    },
    {
      id: "before-paying",
      title: "What should I check before paying for one?",
      body: (
        <>
          <ul>
            <li>Which timeframes the plan includes, and how many years of history at each.</li>
            <li>Whether the pairs you trade are covered.</li>
            <li>The caps on sessions, projects and trades, and whether they reset.</li>
            <li>How orders are filled in the simulation, and whether the spread is real history or a setting.</li>
            <li>Whether you can export your trades, so that your record is not locked in.</li>
            <li>Whether it is a subscription or a one-time licence.</li>
          </ul>
          <p>
            Whatever the tool, a replay record shows how you decided on past charts. It does not predict results with
            money, and most retail accounts that trade for real lose, as the regulators&rsquo; figures in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link> show.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "Is there a free forex replay tool that needs no account?",
      answer: `Forex Player needs no account and is free. It replays one European Central Bank reference rate per pair per day for ${pairs.length} pairs, so it has no intraday data. The TradesViz guest demo also needs no sign-up, but it runs on S&P futures or one Indian stock, not on currencies.`,
    },
    {
      question: "What does the free plan of FX Replay include?",
      answer: `As its pricing page said on ${checked}: "2 backtesting sessions", "1 indicator" and 50 trades per session, after signing up. Check the pricing page for the current limits.`,
    },
    {
      question: "What does the free plan of Forex Tester Online include?",
      answer: `As its free plan page said on ${checked}: a sign-up, "No credit card. No trial clock.", 100 days and 100 trades per project, and 3 active projects. Check the page for the current limits.`,
    },
    {
      question: "Can I use bar replay on TradingView's Basic plan?",
      answer: `TradingView's pricing page on ${checked} listed "Trading in bar replay: Included" on all plans. On the Basic plan it showed "Historical data by the minute: Not included", with daily and longer timeframes all available.`,
    },
  ],
  sources: [
    { label: "FX Replay: pricing and free plan limits", url: sources.fxReplayPricing },
    { label: "Forex Tester Online: free plan", url: sources.forexTesterFree },
    { label: "TradingView: plan comparison (bar replay, historical data by the minute)", url: sources.tradingviewPricing },
    { label: "TradesViz: trading simulator features", url: sources.tradesviz },
    { label: "MetaTrader 5: Strategy Tester", url: sources.mt5 },
    { label: "LuxAlgo: replay feature", url: sources.luxalgo },
    { label: "European Central Bank: euro foreign exchange reference rates (Forex Player's data)", url: dataset.sourceUrl },
  ],
  related: [
    { href: "/", label: "Try replay now in the Player" },
    { href: "/guides/what-is-bar-replay", label: "What bar replay is and how to practise with it" },
    { href: "/methodology", label: "How the Player works, and its limits" },
    { href: "/guides/practise-forex-without-money", label: "How to practise forex trading without risking money" },
  ],
};
