import Link from "next/link";
import { afterLosingStreak, convert, positionSize } from "@/lib/calc";
import { advance, newSession, openPosition, START_BALANCE } from "@/lib/engine";
import { indexOf, rateText } from "@/lib/figures.server";
import { fmtDate, fmtLots, fmtMoney, fmtNumber, fmtPct, fmtR, fmtRate } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or by the site's own functions.
const perEuro = dataset.perEuro;
const usdPerYen = convert(perEuro, "JPY", "USD");
const usdPerPound = convert(perEuro, "GBP", "USD");
const usdJpy = convert(perEuro, "USD", "JPY");

const examples = [
  { pair: "EUR/USD", balance: 10_000, riskPct: 1, stopPips: 50, pip: 0.0001, quoteToAccount: 1 },
  { pair: "USD/JPY", balance: 5_000, riskPct: 2, stopPips: 40, pip: 0.01, quoteToAccount: usdPerYen },
  { pair: "EUR/GBP", balance: 10_000, riskPct: 1, stopPips: 100, pip: 0.0001, quoteToAccount: usdPerPound },
].map((input) => {
  const result = positionSize(input);
  const perUnit = input.stopPips * input.pip * input.quoteToAccount;
  return { ...input, result, perUnit, riskAfterRounding: result.unitsMicro * perUnit };
});
const [first, second, third] = examples;

// The same account and risk as the first example, with a stop twice as far away.
const wider = positionSize({ balance: 10_000, riskPct: 1, stopPips: 100, pip: 0.0001, quoteToAccount: 1 });

// An account too small for one micro lot at this risk and stop.
const small = { balance: 500, riskPct: 1, stopPips: 100 };
const smallResult = positionSize({ ...small, pip: 0.0001, quoteToAccount: 1 });

const streaks = [5, 10, 20, 30];
const risks = [1, 2, 5, 10];
const left = (riskPct: number, n: number) => fmtPct(afterLosingStreak(riskPct, n) * 100, 2, false);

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
const francShare = (Math.abs(francTrade.pnl) / START_BALANCE) * 100;

const ecbRates = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";

export const guide: Guide = {
  slug: "position-sizing-one-percent-rule",
  title: "The 1% rule worked out: how to size a forex position",
  description:
    "Position size is the money you risk divided by what one unit loses at the stop. The formula, three worked examples, and what a run of losses costs at 1% to 10%.",
  summary: "The position size formula with three worked examples, what rounding to micro lots does, and what a losing run costs at 1%, 2%, 5% and 10% risk.",
  topic: "risk",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Position size is the money you are prepared to lose on a trade, divided by what one unit of the pair loses if the
      stop is reached. With {fmtMoney(first.balance, "USD", 0)}, 1% at risk and a stop {first.stopPips} pips away on
      EUR/USD, that is {fmtNumber(first.result.units)} units, or {fmtLots(first.result.units)} lots. The 1% is a common
      rule of thumb, not a regulation, and the sum works the same way with any percentage.
    </>
  ),
  keyPoints: [
    <>Units = (account × risk %) ÷ (stop in pips × pip size × value of one unit of the quote currency in the account currency).</>,
    <>
      The stop distance sets the size. For the same money at risk, a stop twice as far away means a position half as
      large.
    </>,
    <>
      Ten losses in a row at 1% each leave {left(1, 10)} of the account. Ten in a row at 10% each leave {left(10, 10)}.
    </>,
    <>Round the result down, never up: rounding up risks more than the amount you chose.</>,
    <>
      Sizing fixes the loss only if the stop is filled at its level. In this site&rsquo;s data a trade sized to lose 1%
      lost {fmtPct(francShare, 2, false)} of the account when the Swiss franc floor broke.
    </>,
  ],
  sections: [
    {
      id: "formula",
      title: "How do you work out a position size?",
      body: (
        <>
          <p>
            Start from the loss you accept, not from the size you would like. Three numbers go in: the account balance,
            the share of it you put at risk on one trade, and the distance from your entry to your stop in pips.
          </p>
          <p className="formula">
            units = (balance × risk %) ÷ (stop in pips × pip size × value of one quote unit in the account currency)
          </p>
          <ol>
            <li>
              <strong>Money at risk.</strong> {fmtMoney(first.balance, "USD", 0)} × 1% = {fmtMoney(first.result.riskAmount)}.
            </li>
            <li>
              <strong>Loss per unit at the stop.</strong> {first.stopPips} pips × 0.0001 = {fmtMoney(first.perUnit, "USD", 4)} for
              each unit of EUR/USD, because the pair is quoted in dollars and the account is in dollars.
            </li>
            <li>
              <strong>Divide.</strong> {fmtMoney(first.result.riskAmount)} ÷ {fmtMoney(first.perUnit, "USD", 4)} ={" "}
              {fmtNumber(first.result.units)} units, which is {fmtLots(first.result.units)} of a standard lot.
            </li>
          </ol>
          <p>
            The pip size is 0.0001 for most pairs and 0.01 for pairs quoted in yen, by market convention. The last term
            of the formula matters when the pair is quoted in a currency other than the account&rsquo;s: the loss is then
            made in that currency and has to be converted.{" "}
            <Link href="/guides/pips-and-pip-value">What a pip is and what it is worth</Link> covers that conversion.
          </p>
          <p>
            Notice what the formula does with the stop. Keep the account and the risk the same and move the stop from{" "}
            {first.stopPips} to 100 pips, and the size falls from {fmtNumber(first.result.units)} to{" "}
            {fmtNumber(wider.units)} units. A wider stop is not a bigger risk when the position is sized from it.
          </p>
        </>
      ),
    },
    {
      id: "examples",
      title: "Three worked examples",
      body: (
        <>
          <p>
            All three use a US dollar account and the European Central Bank&rsquo;s reference rates of{" "}
            {fmtDate(dataset.lastDate)}.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Position sizes for three trades in a US dollar account</caption>
              <thead>
                <tr>
                  <th scope="col">Pair</th>
                  <th scope="col" className="num">Account</th>
                  <th scope="col" className="num">Risk</th>
                  <th scope="col" className="num">Stop</th>
                  <th scope="col" className="num">Exact units</th>
                  <th scope="col" className="num">Whole micro lots</th>
                </tr>
              </thead>
              <tbody>
                {examples.map((example) => (
                  <tr key={example.pair}>
                    <th scope="row">{example.pair}</th>
                    <td className="num">{fmtMoney(example.balance, "USD", 0)}</td>
                    <td className="num">
                      {example.riskPct}% ({fmtMoney(example.result.riskAmount, "USD", 0)})
                    </td>
                    <td className="num">{example.stopPips} pips</td>
                    <td className="num">{fmtNumber(example.result.units)}</td>
                    <td className="num">{fmtNumber(example.result.unitsMicro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <strong>EUR/USD.</strong> The quote currency is the account currency, so no conversion is needed and the
            answer is the one worked through above.
          </p>
          <p>
            <strong>USD/JPY.</strong> The loss is made in yen. At {fmtRate(usdJpy, 4)} yen to the dollar, one yen is
            worth {fmtMoney(usdPerYen, "USD", 6)}, so a stop of {second.stopPips} pips costs {second.stopPips} × 0.01 ×{" "}
            {fmtMoney(usdPerYen, "USD", 6)} = {fmtMoney(second.perUnit, "USD", 6)} per unit.{" "}
            {fmtMoney(second.result.riskAmount, "USD", 0)} divided by that is {fmtNumber(second.result.units)} units.
          </p>
          <p>
            <strong>EUR/GBP.</strong> The loss is made in pounds. One pound is worth {fmtMoney(usdPerPound, "USD", 6)},
            so a stop of {third.stopPips} pips costs {fmtMoney(third.perUnit, "USD", 6)} per unit, and{" "}
            {fmtMoney(third.result.riskAmount, "USD", 0)} buys {fmtNumber(third.result.units)} units.
          </p>
          <p>
            The <Link href="/calculators/position-size">position size calculator</Link> does the same sum for any pair,
            stop and account currency.
          </p>
        </>
      ),
    },
    {
      id: "rounding",
      title: "What does rounding down to micro lots do?",
      body: (
        <>
          <p>
            Lot sizes are a market convention: a standard lot is 100,000 units, a mini lot 10,000 and a micro lot 1,000.
            The Player trades in whole micro lots, so it rounds every size down to the nearest 1,000 units.
          </p>
          <p>
            Rounding down means risking slightly less than planned. In the USD/JPY example {fmtNumber(second.result.units)}{" "}
            units become {fmtNumber(second.result.unitsMicro)}, and the loss at the stop is{" "}
            {fmtMoney(second.riskAfterRounding)} instead of {fmtMoney(second.result.riskAmount)}. In the EUR/GBP example{" "}
            {fmtNumber(third.result.units)} units become {fmtNumber(third.result.unitsMicro)}, and the loss at the stop is{" "}
            {fmtMoney(third.riskAfterRounding)}. Rounding up would do the opposite and put more at risk than the
            percentage you chose.
          </p>
          <p>
            On a small account the result can fall below one micro lot. With {fmtMoney(small.balance, "USD", 0)},{" "}
            {small.riskPct}% at risk and a stop {small.stopPips} pips away on EUR/USD, the formula gives{" "}
            {fmtNumber(smallResult.units)} units, which rounds down to nothing. The Player says so in plain words:
            &ldquo;This risk is too small for the smallest position (1,000 units). Raise the risk or tighten the
            stop.&rdquo;
          </p>
        </>
      ),
    },
    {
      id: "why-one-percent",
      title: "Why 1%, and not 5% or 10%?",
      body: (
        <>
          <p>
            No regulator sets a figure for risk per trade, and this site does not recommend one. The 1% in the title is
            a rule of thumb. The reason a small figure is common is arithmetic: losses come in runs, and each loss is
            taken from what the last one left.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Share of the account left after a run of losses, by risk per trade</caption>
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
                        {left(risk, n)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The table shows the share of the account that is left, assuming every loss is exactly the planned amount.
            After 20 losses in a row an account risking 1% still has {left(1, 20)} of its money. An account risking 10%
            has {left(10, 20)}. The smaller the share that remains, the larger the gain needed to get back, which is the
            subject of <Link href="/guides/drawdown-and-recovery">drawdown and recovery</Link>.
          </p>
          <p>
            The Player&rsquo;s order ticket starts at 1% and accepts anything from 0.1% to 100%, so you can replay the
            same period at different settings and compare the reports.
          </p>
        </>
      ),
    },
    {
      id: "limits",
      title: "What does sizing by risk not protect against?",
      body: (
        <>
          <p>
            The formula assumes the trade is closed at the stop. A stop is an instruction to close at the next price
            available, and when a market moves in one step the next price can be a long way past it.
          </p>
          <p>
            The Player shows this with real rates. Take a long position in EUR/CHF on {fmtDate("2015-01-14")}, at a
            reference rate of {rateText("EURCHF", "2015-01-14")}, sized to lose 1% of {fmtMoney(START_BALANCE, "USD", 0)}{" "}
            with a stop 100 pips away: {fmtNumber(francTrade.units)} units and {fmtMoney(francRisk)} at risk. The next
            published rate was {rateText("EURCHF", "2015-01-15")}. The trade closes there, not at the stop, for a result
            of {fmtMoney(francTrade.pnl)}, which is {fmtR(francTrade.r)}: about twenty times the planned loss, and{" "}
            {fmtPct(francShare, 2, false)} of the account. You can replay it in the{" "}
            <Link href="/scenarios/swiss-franc-2015">Swiss franc scenario</Link>.
          </p>
          <p>
            Sizing also says nothing about whether a strategy makes money. It limits what each loss costs; it does not
            change how often losses come. Regulators&rsquo; figures show that most retail accounts lose money, and they
            are set out in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
        </>
      ),
    },
    {
      id: "in-the-player",
      title: "How do you practise this?",
      body: (
        <>
          <p>
            Open <Link href="/">the Player</Link>, type a risk percentage and a stop distance into the order ticket, and
            it shows the size in units and lots, the dollars at risk and the margin before you place the trade. Change
            the stop and watch the size move the other way. The report at the end of a session measures every trade in
            R, the multiple of the amount risked, so results at different sizes can be compared.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "How do I calculate position size in forex?",
      answer:
        "Multiply the account balance by the percentage you put at risk, then divide by the loss per unit at the stop: the stop distance in pips, times the pip size, times the value of one unit of the quote currency in your account currency. Round the result down.",
    },
    {
      question: "What is the 1% rule in trading?",
      answer:
        "A rule of thumb for sizing: choose the position so that being stopped out costs 1% of the account. It is not a regulation. The same formula works with any percentage.",
    },
    {
      question: "How many lots is 1% of a $10,000 account?",
      answer: `It depends on the stop. On EUR/USD in a dollar account, 1% of $10,000 is $100: with a stop 50 pips away that is ${fmtNumber(first.result.units)} units (${fmtLots(first.result.units)} lots), and with a stop 100 pips away it is ${fmtNumber(wider.units)} units (${fmtLots(wider.units)} lots).`,
    },
    {
      question: "Does a wider stop mean more risk?",
      answer:
        "Not when the position is sized from the stop. The number of units falls in proportion to the stop distance, so the money lost at the stop stays the same.",
    },
  ],
  sources: [
    { label: "European Central Bank: euro foreign exchange reference rates (the rates used in the examples)", url: ecbRates },
  ],
  related: [
    { href: "/calculators/position-size", label: "Position size calculator" },
    { href: "/guides/pips-and-pip-value", label: "What a pip is and what it is worth" },
    { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery: what a losing run costs" },
    { href: "/guides/leverage-and-margin", label: "Leverage and margin: the limits and the close-out" },
  ],
};
