import Link from "next/link";
import { AffiliateLink } from "@/components/AffiliateLink";
import { Disclosure } from "@/components/Disclosure";
import { TrustPage } from "@/components/TrustPage";
import { Ext } from "@/components/ui";
import { groupLabels, pairs } from "@/data/pairs";
import { CLOSE_OUT_LEVEL, DEFAULT_LEVERAGE, LENGTH_OPTIONS, LEVERAGE_OPTIONS, requiredMargin, sizeUnits, START_BALANCE, TARGET_OPTIONS } from "@/lib/engine";
import { runExample } from "@/lib/examples.server";
import { rate, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { pageMetadata } from "@/lib/seo";
import { WINDOW } from "@/lib/series";

const path = "/methodology";
const ECB_RATES = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";
const ECB_TERMS = "https://www.ecb.europa.eu/services/disclaimer/html/index.en.html";
const ESMA = "https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors";

export const metadata = pageMetadata({
  title: "How the Player works: the data, the rules and the limits",
  description:
    "Every rule of the Forex Player simulator: where the daily rates come from, how pairs are calculated, how trades are sized, filled and closed, and what it cannot show.",
  path,
});

// The four worked examples of docs/SPEC.md, run through the engine the Player uses.
const sizingRate = rate("EURUSD", "2020-03-02");
const sizingUnits = sizeUnits(START_BALANCE * 0.01, 150, 0.0001, 1).units;
const sizingMargin = requiredMargin(sizingUnits, sizingRate, 1, DEFAULT_LEVERAGE);
const franc = runExample({ pairId: "EURCHF", date: "2015-01-14", direction: 1, riskPct: 1, stopPips: 100, targetR: null });
const yen = runExample({ pairId: "USDJPY", date: "2024-07-11", direction: -1, riskPct: 1, stopPips: 200, targetR: 2 });
const pound = runExample({ pairId: "GBPUSD", date: "2016-06-23", direction: 1, riskPct: 2, stopPips: 100, targetR: null });

const ecbPairs = pairs.filter((p) => p.source === "ecb").map((p) => p.label);
const calculatedPairs = pairs.filter((p) => p.source === "calculated").map((p) => p.label);

export default function MethodologyPage() {
  return (
    <TrustPage
      path={path}
      name="How the Player works"
      title="How the Player works"
      updated="2026-12-07"
      lead="The Player replays one exchange rate per day and never fills a trade at a price that was not published. This page sets out the data, every rule and formula, and what a daily simulator cannot show."
    >
      <h2 id="data">Where the rates come from</h2>
      <p>
        All rates are the European Central Bank&apos;s{" "}
        <Ext href={ECB_RATES}>euro foreign exchange reference rates</Ext>: one rate per currency against the euro for
        each working day, from {fmtDate(dataset.firstDate)} to {fmtDate(dataset.lastDate)}, {fmtNumber(dataset.days)}{" "}
        days in all. The ECB describes them this way: &quot;The reference rates are usually updated at around 16:00 CET
        every working day, except on TARGET closing days. They are based on the daily concertation procedure between
        central banks across Europe, which normally takes place around 14:10 CET. The reference rates are published for
        information purposes only. Using the rates for transaction purposes is strongly discouraged.&quot;
      </p>
      <p>
        So each number is a snapshot of one moment in the European afternoon. It is not a closing price, it has no bid
        and ask, and nobody could have traded at it. It is a public, consistent record of where currencies stood, which
        is what a practice tool needs.
      </p>
      <p>
        The ECB <Ext href={ECB_TERMS}>allows its statistics to be reused free of charge</Ext> provided the source is
        cited and any changes are stated. The source is the ECB. The changes made here are the calculated pairs
        described next.
      </p>

      <h2 id="pairs">How the pairs are calculated</h2>
      <p>
        Four pairs are reference rates as published: {ecbPairs.join(", ")}. The other {calculatedPairs.length} are
        calculated by Forex Player from two euro rates for the same day: {calculatedPairs.join(", ")}.
      </p>
      <p className="formula">
        USD/JPY = EUR/JPY ÷ EUR/USD{"\n"}GBP/USD = EUR/USD ÷ EUR/GBP{"\n"}in general: base/quote = EUR/quote ÷ EUR/base
      </p>
      <p>
        Calculated rates are rounded to six decimals, or four for pairs quoted in yen. On 11 July 2024, for example, the
        reference rates give USD/JPY as {rateText("USDJPY", "2024-07-11")}. A calculated rate is consistent with the
        euro rates of that afternoon; it is not a quote from the market for that pair.
      </p>

      <h2 id="session">A session</h2>
      <ul>
        <li>
          The account starts at {fmtMoney(START_BALANCE, "USD", 0)}, in US dollars, on paper.
        </li>
        <li>
          The chart shows the {WINDOW} published days before the first day. A session runs for {LENGTH_OPTIONS.join(", ")}{" "}
          days, or to the end of the data.
        </li>
        <li>A start date on a weekend or holiday moves forward to the next published day.</li>
        <li>
          Blind mode hides the dates and picks a start at random. The dates are shown when the session ends.
        </li>
        <li>One position can be open at a time.</li>
        <li>
          A session ends when its days run out, when you end it, when the data runs out, or when the account reaches
          zero. An open position is then closed at that day&apos;s rate.
        </li>
      </ul>

      <h2 id="rules">The trading rules</h2>
      <p>
        In the formulas, <code>mid</code> is the pair&apos;s rate on a day, <code>pip</code> is 0.01 for pairs quoted in
        yen and 0.0001 otherwise, and <code>q2u</code> is the value of one unit of the quote currency in US dollars on
        that day (1 when the quote currency is the dollar).
      </p>
      <h3>Fills and the spread</h3>
      <p className="formula">
        half spread h = spread in pips × pip ÷ 2{"\n"}buy at mid + h, sell at mid − h
      </p>
      <p>
        A long position is opened at <code>mid + h</code> and closed at <code>mid − h</code>; a short is the reverse.
        The spread is an assumption, not a quote: {pairs.filter((p) => p.group === "major")[0].spread} pip for the{" "}
        {groupLabels.major.toLowerCase()}, {pairs.filter((p) => p.group === "cross")[0].spread} pips for the{" "}
        {groupLabels.cross.toLowerCase()} and {pairs.filter((p) => p.group === "exotic")[0].spread} pips for USD/ZAR and
        USD/MXN. You can set it anywhere from 0 to 500 pips. Real spreads differ by provider and by the hour.
      </p>
      <h3>Position size</h3>
      <p className="formula">
        risk in dollars = equity × risk % ÷ 100{"\n"}units = risk in dollars ÷ (stop in pips × pip × q2u), rounded down
        to 1,000
      </p>
      <p>
        You choose the risk and the stop; the Player works out the size. The smallest position is 1,000 units, a micro
        lot. A risk too small for that is refused with a message.
      </p>
      <h3>Margin and leverage</h3>
      <p className="formula">margin = units × mid × q2u ÷ leverage</p>
      <p>
        Leverage starts at {DEFAULT_LEVERAGE}:1 and can be set to {LEVERAGE_OPTIONS.join(", ")} to 1. A position whose
        margin is more than the account&apos;s equity is refused.
      </p>
      <h3>Stop and target</h3>
      <p>
        The stop is the chosen number of pips from the day&apos;s rate. The target is optional: {TARGET_OPTIONS.join(", ")}{" "}
        times the stop distance, on the other side.
      </p>
      <h3>What happens on each new day</h3>
      <ol>
        <li>
          <strong>Margin close-out.</strong> If equity is at or below {CLOSE_OUT_LEVEL * 100}% of the position&apos;s
          margin, the position is closed.
        </li>
        <li>
          <strong>Stop.</strong> Otherwise, if the day&apos;s rate is at or beyond the stop, the position is closed.
        </li>
        <li>
          <strong>Target.</strong> Otherwise, if the day&apos;s rate is at or beyond the target, the position is closed.
        </li>
      </ol>
      <p>
        In every case the position is closed at that day&apos;s rate, less half the spread, and not at the level. This is
        the central simplification. With one rate a day there is no way to know what happened between two rates, so the
        Player does not pretend to. The consequence is that a stopped trade usually loses more than 1R and a trade that
        reaches its target usually earns more than planned, sometimes by a wide margin.
      </p>
      <h3>Profit, loss and R</h3>
      <p className="formula">
        result in dollars = direction × units × (exit price − entry price) × q2u on the exit day{"\n"}R = result ÷ (units
        × stop in pips × pip × q2u on the entry day)
      </p>
      <p>
        R is the result as a multiple of the loss you planned. Equity is the balance plus the result of the open
        position. If a loss is larger than the account, the balance is set to zero, the shortfall is shown, and the
        session ends.
      </p>

      <h2 id="defaults">Where the defaults come from</h2>
      <p>
        The {DEFAULT_LEVERAGE}:1 leverage, the close-out at {CLOSE_OUT_LEVEL * 100}% of margin and the floor at zero
        follow the measures the European Securities and Markets Authority agreed for retail accounts in 2018:{" "}
        <Ext href={ESMA}>
          &quot;30:1 for major currency pairs&quot;, a margin close-out &quot;at 50% of minimum required margin&quot;
          and negative balance protection
        </Ext>
        . The Player applies 30:1 to every pair for simplicity; under those measures other pairs are limited to 20:1.{" "}
        <Link href="/guides/leverage-and-margin">Leverage and margin</Link> has the rules for the EU, the UK and the US.
        Pip and lot sizes are market conventions.
      </p>

      <h2 id="examples">Worked examples</h2>
      <p>These are computed by the same code the Player runs, from the same data.</p>
      <ol>
        <li>
          <strong>Sizing.</strong> EUR/USD on {fmtDate("2020-03-02")} at {fmtRate(sizingRate, 4)}, equity{" "}
          {fmtMoney(START_BALANCE, "USD", 0)}, risk 1%, stop 150 pips: {fmtNumber(sizingUnits)} units, with margin of{" "}
          {fmtMoney(sizingMargin)} at {DEFAULT_LEVERAGE}:1.
        </li>
        <li>
          <strong>A stop that could not protect.</strong> EUR/CHF bought on {fmtDate(franc.entryDate)} with 1% at risk
          and a stop 100 pips away: {fmtNumber(franc.position.units)} units at {fmtRate(franc.position.entryPrice, 4)},
          stop level {fmtRate(franc.position.stop, 4)}.{" "}
          {franc.trade && franc.exitDate
            ? `The next day's rate is far below the stop, so the trade closes at ${fmtRate(franc.trade.exitPrice, 4)} for ${fmtSignedMoney(franc.trade.pnl)}, which is ${fmtR(franc.trade.r)} against a planned loss of ${fmtMoney(franc.position.riskUsd)}.`
            : ""}{" "}
          <Link href="/scenarios/swiss-franc-2015">Replay it</Link>.
        </li>
        <li>
          <strong>A target reached.</strong> USD/JPY sold on {fmtDate(yen.entryDate)} with 1% at risk, a stop 200 pips
          away and a target at twice that: {fmtNumber(yen.position.units)} units at {fmtRate(yen.position.entryPrice, 4)},
          target {yen.position.target === null ? "" : fmtRate(yen.position.target, 4)}.{" "}
          {yen.trade && yen.exitDate
            ? `It closes on ${fmtDate(yen.exitDate)} at ${fmtRate(yen.trade.exitPrice, 4)}, the first daily rate beyond the target, for ${fmtSignedMoney(yen.trade.pnl)} (${fmtR(yen.trade.r)}) after ${yen.days} trading days.`
            : ""}
        </li>
        <li>
          <strong>Rounding at an exact multiple.</strong> GBP/USD bought on {fmtDate(pound.entryDate)} with 2% at risk
          and a stop 100 pips away is exactly {fmtNumber(pound.position.units)} units.{" "}
          {pound.trade ? `The next day's rate closes it for ${fmtSignedMoney(pound.trade.pnl)} (${fmtR(pound.trade.r)}), leaving ${fmtMoney(pound.balanceAfter)}.` : ""}{" "}
          <Link href="/scenarios/brexit-vote-2016">Replay it</Link>.
        </li>
      </ol>

      <h2 id="limits">What the Player cannot do</h2>
      <ul>
        <li>
          <strong>Nothing within the day.</strong> No highs and lows, no candlesticks, no intraday stops. A price that
          was reached and left between two reference rates does not exist here.{" "}
          <Link href="/scenarios/pound-mini-budget-2022">The pound in September 2022</Link> is an example.
        </li>
        <li>
          <strong>No real prices.</strong> Reference rates are not tradable, the spread is assumed, and there is no
          slippage beyond the daily-rate rule above.
        </li>
        <li>
          <strong>No financing.</strong> Holding a leveraged position overnight has a cost or a credit in real accounts.
          It is not modelled, which flatters long holds.
        </li>
        <li>
          <strong>One position, one account currency.</strong> No pending orders, no trailing stops, no partial closes,
          and the account is always in US dollars.
        </li>
        <li>
          <strong>No pressure.</strong> Nothing is at stake, and decisions made without stakes are not the decisions
          made with them.
        </li>
      </ul>
      <p>
        For these reasons a result here says nothing about results with real money.{" "}
        <Link href="/guides/how-many-forex-traders-lose-money">Most retail accounts lose</Link>.
      </p>

      <h2 id="intraday">If you need intraday replay</h2>
      <Disclosure />
      <p>
        Practising on the minutes inside a day needs a different kind of tool. Three dedicated replay products are{" "}
        <AffiliateLink id="fx-replay" />, <AffiliateLink id="forex-tester" /> and <AffiliateLink id="tradingview" />.
        Forex Player has not used or tested them.{" "}
        <Link href="/guides/forex-replay-tools-compared">Replay tools compared</Link> lists what each one&apos;s own
        pages say about accounts, free plans and data.
      </p>

      <h2 id="updates">Updates and corrections</h2>
      <p>
        The dataset is refreshed by downloading the ECB&apos;s file again and regenerating every pair; the latest day
        included is shown on the home page and on each pair page. The code that implements these rules is tested against
        the worked examples above. If a number on the site looks wrong, write to the address on the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </TrustPage>
  );
}
