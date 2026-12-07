import Link from "next/link";
import { Ext } from "@/components/ui";
import { pairs } from "@/data/pairs";
import { convert, pipValue } from "@/lib/calc";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtRate } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { rangeStats, yearlyTable } from "@/lib/stats";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or by the site's own functions.
const perEuro = dataset.perEuro;
const lot = 100_000;
const lastFullYear = Number(dataset.lastDate.slice(0, 4)) - 1;

const rows = pairs.map((pair) => {
  const usdPerQuote = convert(perEuro, pair.quote, "USD");
  const year = yearlyTable(getSeries(pair.id), pair.pip).find((row) => row.year === lastFullYear);
  if (!year) throw new Error(`${pair.id} has no rates for ${lastFullYear}`);
  return {
    pair,
    latest: convert(perEuro, pair.base, pair.quote),
    usdPerQuote,
    value: pipValue({ units: lot, pip: pair.pip, quoteToAccount: usdPerQuote }),
    avgDailyPips: year.avgDailyPips,
  };
});
const row = (id: string) => {
  const hit = rows.find((r) => r.pair.id === id);
  if (!hit) throw new Error(`No pair ${id}`);
  return hit;
};
const eurUsd = row("EURUSD");
const usdJpy = row("USDJPY");
const usdZar = row("USDZAR");

const lots = [
  { name: "Standard lot", units: 100_000 },
  { name: "Mini lot", units: 10_000 },
  { name: "Micro lot", units: 1_000 },
].map((size) => ({
  ...size,
  dollarQuoted: pipValue({ units: size.units, pip: 0.0001, quoteToAccount: 1 }),
  yenQuoted: pipValue({ units: size.units, pip: 0.01, quoteToAccount: usdJpy.usdPerQuote }),
}));

// The yen's range in the dataset shows how far a pip value can move.
const yenRange = rangeStats(getSeries("USDJPY"));
const yenPipAt = (rate: number) => pipValue({ units: lot, pip: 0.01, quoteToAccount: 1 / rate });

const hundredPipsShare = (r: (typeof rows)[number]) => ((100 * r.pair.pip) / r.latest) * 100;

// A stop of 50 pips on 20,000 units of EUR/USD, to show how pips become money.
const stopExample = { units: 20_000, stopPips: 50 };
const stopExamplePip = pipValue({ units: stopExample.units, pip: 0.0001, quoteToAccount: 1 });

const sources = {
  cftc: "https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CFTCGlossary/index.htm",
  ecb: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
};

export const guide: Guide = {
  slug: "pips-and-pip-value",
  title: "What a pip is and what it is worth",
  description:
    "A pip is 0.0001 for most currency pairs and 0.01 for yen pairs. What one pip is worth in money, the formula, and a table of pip values for 14 pairs.",
  summary: "The pip sizes used by convention, the pip value formula, and a table of what one pip is worth in dollars for 14 pairs.",
  topic: "risk",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      A pip is the unit currency prices are counted in: by convention 0.0001 for most pairs and 0.01 for pairs quoted in
      yen. What a pip is worth in money depends on the size of the position and on the currency the pair is quoted in.
      For 100,000 units of EUR/USD it is {fmtMoney(eurUsd.value)}, and for 100,000 units of USD/JPY at{" "}
      {fmtRate(usdJpy.latest, 2)} it is {fmtMoney(usdJpy.value)}.
    </>
  ),
  keyPoints: [
    <>By market convention one pip is 0.0001 for most pairs and 0.01 for pairs quoted in Japanese yen.</>,
    <>Pip value = units × pip size × value of one unit of the quote currency in the account currency.</>,
    <>
      In a US dollar account, one pip on 100,000 units of any pair quoted in dollars is always {fmtMoney(eurUsd.value)}.
      On 10,000 units it is {fmtMoney(lots[1].dollarQuoted)} and on 1,000 units {fmtMoney(lots[2].dollarQuoted)}.
    </>,
    <>
      When the pair is quoted in another currency the pip value moves with the exchange rate. One pip on 100,000 USD/JPY
      has been worth between {fmtMoney(yenPipAt(yenRange.high.rate))} and {fmtMoney(yenPipAt(yenRange.low.rate))} in this
      site&rsquo;s data.
    </>,
    <>
      A pip count says nothing about the size of a move until you know the pair: in {lastFullYear} EUR/USD changed by{" "}
      {fmtNumber(eurUsd.avgDailyPips, 0)} pips a day on average and USD/ZAR by {fmtNumber(usdZar.avgDailyPips, 0)}.
    </>,
  ],
  sections: [
    {
      id: "what-is-a-pip",
      title: "What is a pip?",
      body: (
        <>
          <p>
            The US Commodity Futures Trading Commission&rsquo;s glossary defines it in one line:{" "}
            <Ext href={sources.cftc}>&ldquo;Pip: The smallest price unit of a commodity or currency.&rdquo;</Ext> In the
            currency market the unit is fixed by convention, not by a rule: the fourth decimal place for most pairs and
            the second decimal place for pairs quoted in yen.
          </p>
          <p>
            So when EUR/USD goes from {fmtRate(eurUsd.latest, 4)} to {fmtRate(eurUsd.latest + eurUsd.pair.pip, 4)} it has
            risen one pip, and when USD/JPY goes from {fmtRate(usdJpy.latest, 2)} to{" "}
            {fmtRate(usdJpy.latest + usdJpy.pair.pip, 2)} it has risen one pip. A move from{" "}
            {fmtRate(eurUsd.latest, 4)} to {fmtRate(eurUsd.latest + 50 * eurUsd.pair.pip, 4)} is 50 pips.
          </p>
          <p>
            Prices are sometimes shown with more decimals than the pip. On this site EUR/GBP is shown to five decimals,
            because that is how the European Central Bank publishes its sterling reference rate. The pip is still the
            fourth decimal, and the fifth is a tenth of a pip.
          </p>
        </>
      ),
    },
    {
      id: "pip-value",
      title: "How much is one pip worth?",
      body: (
        <>
          <p>
            A pip is a change in price. It becomes money when it is multiplied by a position, and the result comes out in
            the currency the pair is quoted in, the second one in its name.
          </p>
          <p className="formula">pip value = units × pip size × value of one unit of the quote currency in the account currency</p>
          <p>
            For EUR/USD in a US dollar account the last term is 1, because the pair is already quoted in dollars: 100,000
            × 0.0001 × 1 = {fmtMoney(eurUsd.value)}. For USD/JPY the result is first in yen, 100,000 × 0.01 = 1,000 yen,
            and one yen is worth {fmtMoney(usdJpy.usdPerQuote, "USD", 6)} at a rate of {fmtRate(usdJpy.latest, 4)}, which
            makes {fmtMoney(usdJpy.value)}.
          </p>
          <p>
            Position sizes are usually named in lots, another convention. One pip on each, in a dollar account, at the
            reference rates of {fmtDate(dataset.lastDate)}:
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Value of one pip by lot size in a US dollar account</caption>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col" className="num">Units</th>
                  <th scope="col" className="num">Pair quoted in dollars</th>
                  <th scope="col" className="num">USD/JPY</th>
                </tr>
              </thead>
              <tbody>
                {lots.map((size) => (
                  <tr key={size.name}>
                    <th scope="row">{size.name}</th>
                    <td className="num">{fmtNumber(size.units)}</td>
                    <td className="num">{fmtMoney(size.dollarQuoted)}</td>
                    <td className="num">{fmtMoney(size.yenQuoted)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The <Link href="/calculators/pip-value">pip value calculator</Link> works this out for any size and any of
            eight account currencies.
          </p>
        </>
      ),
    },
    {
      id: "by-pair",
      title: "What is a pip worth on each pair?",
      body: (
        <>
          <p>
            The table gives the value of one pip on 100,000 units in US dollars for the 14 pairs on this site, from the
            reference rates of {fmtDate(dataset.lastDate)}. The last column is the average change from one published
            rate to the next during {lastFullYear}, in pips, calculated from the same data.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Pip size, pip value and average daily change for 14 currency pairs</caption>
              <thead>
                <tr>
                  <th scope="col">Pair</th>
                  <th scope="col" className="num">Rate</th>
                  <th scope="col" className="num">One pip</th>
                  <th scope="col" className="num">Pip value, 100,000 units</th>
                  <th scope="col" className="num">Average daily change, {lastFullYear}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.pair.id}>
                    <th scope="row">
                      <Link href={`/pairs/${r.pair.slug}`}>{r.pair.label}</Link>
                    </th>
                    <td className="num">{fmtRate(r.latest, r.pair.decimals)}</td>
                    <td className="num">{r.pair.pip}</td>
                    <td className="num">{fmtMoney(r.value)}</td>
                    <td className="num">{fmtNumber(r.avgDailyPips, 0)} pips</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Every pair quoted in dollars comes to exactly {fmtMoney(eurUsd.value)}. The others depend on what the quote
            currency is worth in dollars that day. Each pair has its own page under{" "}
            <Link href="/pairs">currency pairs</Link>, with its history in this site&rsquo;s data.
          </p>
        </>
      ),
    },
    {
      id: "why-it-changes",
      title: "Why does the pip value change?",
      body: (
        <>
          <p>
            It changes only when the quote currency is not your account currency. A pip on USD/JPY is always 1,000 yen
            for 100,000 units, but the dollar value of 1,000 yen moves with USD/JPY itself.
          </p>
          <p>
            The range in this site&rsquo;s data is wide. At the pair&rsquo;s lowest reference rate,{" "}
            {fmtRate(yenRange.low.rate, 2)} on {fmtDate(yenRange.low.date)}, one pip on 100,000 units was worth{" "}
            {fmtMoney(yenPipAt(yenRange.low.rate))}. At its highest, {fmtRate(yenRange.high.rate, 2)} on{" "}
            {fmtDate(yenRange.high.date)}, it was worth {fmtMoney(yenPipAt(yenRange.high.rate))}. The same position with
            the same stop in pips put {fmtNumber(yenRange.high.rate / yenRange.low.rate, 1)} times as many dollars at
            risk on the first date as on the second.
          </p>
          <p>
            The Player handles this by converting each trade at the rate of the day it happens. Size is worked out with
            the conversion rate on the entry day, and the result of a trade is converted into dollars at the rate on the
            day it closes. On a long hold in a pair quoted in yen, francs or rand the two can differ.
          </p>
        </>
      ),
    },
    {
      id: "pips-across-pairs",
      title: "Is 50 pips a big move?",
      body: (
        <>
          <p>
            It depends on the pair. A pip is a fixed step in the price, and prices sit at very different levels. A
            hundred pips is {fmtPct(hundredPipsShare(eurUsd), 2, false)} of the EUR/USD rate, {fmtPct(hundredPipsShare(usdJpy), 2, false)}{" "}
            of the USD/JPY rate and {fmtPct(hundredPipsShare(usdZar), 2, false)} of the USD/ZAR rate.
          </p>
          <p>
            The last column of the table above makes the same point with a year of data. In {lastFullYear} the reference
            rate for EUR/USD changed by {fmtNumber(eurUsd.avgDailyPips, 0)} pips from one day to the next on average,
            USD/JPY by {fmtNumber(usdJpy.avgDailyPips, 0)} and USD/ZAR by {fmtNumber(usdZar.avgDailyPips, 0)}. A stop 50
            pips away is {fmtNumber(50 / eurUsd.avgDailyPips, 1)} times the average daily change on EUR/USD and{" "}
            {fmtPct((50 / usdZar.avgDailyPips) * 100, 0, false)} of it on USD/ZAR. This is why the Player suggests a stop from the pair&rsquo;s own recent movement (twice its average
            daily change over the previous 20 days) and why its assumed spread is 1 pip on the major pairs and 100 pips
            on USD/ZAR and USD/MXN.
          </p>
        </>
      ),
    },
    {
      id: "from-pips-to-risk",
      title: "How do pips turn into the money at risk?",
      body: (
        <>
          <p>
            Multiply the pip value of the position by the distance to the stop. {fmtNumber(stopExample.units)} units of
            EUR/USD are worth {fmtMoney(stopExamplePip)} a pip in a dollar account, so a stop {stopExample.stopPips} pips
            away puts {fmtMoney(stopExamplePip * stopExample.stopPips)} at risk if it is filled at its level.
          </p>
          <p>
            Position sizing runs the same sum backwards: start from the money you accept losing and divide by the stop.{" "}
            <Link href="/guides/position-sizing-one-percent-rule">The 1% rule worked out</Link> goes through it step by
            step. The Player&rsquo;s order ticket does both at once and shows the units, the lots and the dollars at risk
            before a trade is placed.
          </p>
          <p>
            None of this arithmetic makes a trade more likely to work. Regulators&rsquo; figures show that most retail
            accounts lose money, and they are set out in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What is a pip in forex?",
      answer:
        "The unit a currency price is counted in. By market convention it is 0.0001, the fourth decimal place, for most pairs, and 0.01, the second decimal place, for pairs quoted in Japanese yen.",
    },
    {
      question: "How much is one pip worth on a standard lot?",
      answer: `On 100,000 units of a pair quoted in US dollars, such as EUR/USD, one pip is worth ${fmtMoney(eurUsd.value)} in a dollar account. For other pairs it depends on the exchange rate: on USD/JPY at ${fmtRate(usdJpy.latest, 2)} it is ${fmtMoney(usdJpy.value)}.`,
    },
    {
      question: "How do I calculate pip value in my account currency?",
      answer:
        "Multiply the number of units by the pip size, which gives the value in the pair's quote currency, then convert that amount into your account currency at the current rate.",
    },
    {
      question: "Is a pip the same size on every pair?",
      answer: `No. It is 0.01 on pairs quoted in yen and 0.0001 on the rest, and the same number of pips is a different share of the price on each pair: 100 pips is ${fmtPct(hundredPipsShare(eurUsd), 2, false)} of the EUR/USD rate and ${fmtPct(hundredPipsShare(usdJpy), 2, false)} of the USD/JPY rate.`,
    },
  ],
  sources: [
    { label: "CFTC Glossary: definition of a pip", url: sources.cftc },
    { label: "European Central Bank: euro foreign exchange reference rates (the rates behind every figure)", url: sources.ecb },
  ],
  related: [
    { href: "/calculators/pip-value", label: "Pip value calculator" },
    { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out: sizing a position" },
    { href: "/pairs", label: "The 14 currency pairs and their history" },
    { href: "/guides/leverage-and-margin", label: "Leverage and margin: the limits and the close-out" },
  ],
};
