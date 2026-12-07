// Forex 101: the beginner's course at /forex-101. Twelve chapters, a glossary and questions.
// The same rules as the guides apply: outside facts are quoted from the sources listed at the
// foot (notes in docs/RESEARCH.md), and every rate and result is computed here from the data.

import Link from "next/link";
import type { ReactNode } from "react";
import { QuoteLab, type LabPair } from "@/components/forex101/QuoteLab";
import { Ext, type FaqItem, type Source } from "@/components/ui";
import { currencyNames, pairs } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { convert, marginRequired, pipValue, positionSize } from "@/lib/calc";
import { START_BALANCE } from "@/lib/engine";
import { runExample } from "@/lib/examples.server";
import { dayMoveText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtR, fmtRate } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { indexOnOrAfter } from "@/lib/series";
import { rangeStats, yearlyTable } from "@/lib/stats";

// ── Figures ─────────────────────────────────────────────────────────────────
const perEuro = dataset.perEuro;
const asOf = fmtDate(dataset.lastDate);
const eurUsd = convert(perEuro, "EUR", "USD");
const usdJpy = convert(perEuro, "USD", "JPY");
const usdPerYen = convert(perEuro, "JPY", "USD");
const r4 = (n: number) => fmtRate(n, 4);

const labPairs: LabPair[] = pairs.map((p) => ({
  id: p.id,
  label: p.label,
  base: p.base,
  quote: p.quote,
  baseName: currencyNames[p.base],
  quoteName: currencyNames[p.quote],
  rate: convert(perEuro, p.base, p.quote),
  decimals: p.decimals,
  pip: p.pip,
  usdPerQuote: convert(perEuro, p.quote, "USD"),
}));

// Chapter 2: the BIS gives "retail-driven" turnover in dollars but no share; this is that
// figure over the preliminary total, both in billions of dollars a day.
const retailShare = (242 / 9_600) * 100;

// Chapter 4: 10,000 units and a move of 100 pips.
const smallUnits = 10_000;
const hundredPips = 100 * 0.0001;
const hundredPipsUsd = pipValue({ units: smallUnits, pip: 0.0001, quoteToAccount: 1 }) * 100;

// Chapter 5: lots.
const lots = [
  { name: "Standard lot", units: 100_000 },
  { name: "Mini lot", units: 10_000 },
  { name: "Micro lot", units: 1_000 },
].map((size) => ({
  ...size,
  dollarQuoted: pipValue({ units: size.units, pip: 0.0001, quoteToAccount: 1 }),
  yenQuoted: pipValue({ units: size.units, pip: 0.01, quoteToAccount: usdPerYen }),
}));
const pipOnMini = lots[1].dollarQuoted;

// Chapter 6: the Player's assumed spreads, read from the pair list.
const spreadOf = (group: string) => [...new Set(pairs.filter((p) => p.group === group).map((p) => p.spread))].join(" or ");
const exoticLabels = pairs.filter((p) => p.group === "exotic").map((p) => p.label).join(" and ");
const spreadCost = (units: number) => pipValue({ units, pip: 0.0001, quoteToAccount: 1 });

// Chapter 7: how small a day's move is, and what leverage does to it.
const lastFullYear = Number(dataset.lastDate.slice(0, 4)) - 1;
const eurUsdYear = yearlyTable(getSeries("EURUSD"), 0.0001).find((row) => row.year === lastFullYear);
if (!eurUsdYear) throw new Error(`EURUSD has no rates for ${lastFullYear}`);
const avgDailyPips = eurUsdYear.avgDailyPips;
const avgDailyShare = ((avgDailyPips * 0.0001) / eurUsd) * 100;
const lot = 100_000;
const notional = lot * eurUsd;
const margin30 = marginRequired({ units: lot, baseToAccount: eurUsd, leverage: 30 });
const onePercent = notional * 0.01;
const onePercentOfMargin = (onePercent / margin30) * 100;

// Chapter 8: sizing by risk, and the stop that was jumped.
const sizing = positionSize({ balance: START_BALANCE, riskPct: 1, stopPips: 50, pip: 0.0001, quoteToAccount: 1 });
// The day the Swiss National Bank ended its minimum rate (the source is linked in the chapter).
const francDay = "2015-01-15";
const franc = runExample({ pairId: "EURCHF", date: "2015-01-14", direction: 1, riskPct: 1, stopPips: 100, targetR: null });
if (!franc.trade || franc.exitDate !== francDay) throw new Error("The franc example did not close on the day the chapter describes");
const francTrade = franc.trade;

// Chapter 9: how far the lowest daily rate of each scenario's replay was below the highest.
function travelIn(pairId: string, startIso: string, length: number): number {
  const series = getSeries(pairId);
  const from = Math.max(0, indexOnOrAfter(series, startIso));
  const { high, low } = rangeStats(series, from, Math.min(series.rates.length - 1, from + length));
  return (1 - low.rate / high.rate) * 100;
}

// What set each episode off, in a few words. Each line restates the scenario's own account.
const triggers: Record<string, string> = {
  "swiss-franc-2015": "A central bank ended the floor it had set under an exchange rate",
  "brexit-vote-2016": "The result of a referendum",
  "euro-parity-2022": "US interest rates rose before the euro area’s did",
  "yen-carry-unwind-2024": "Japan sold dollars for yen, then its central bank raised its policy rate",
  "financial-crisis-2008": "A financial crisis and the bankruptcy of Lehman Brothers",
  "euro-low-2000": "Central banks bought a falling currency together",
  "dash-for-dollars-2020": "The start of a pandemic and a rush for US dollars",
  "pound-mini-budget-2022": "A government’s budget announcement",
};

const episodes = scenarios.map((s) => {
  const trigger = triggers[s.slug];
  if (!trigger) throw new Error(`Forex 101 has no line for the scenario ${s.slug}`);
  const pair = pairs.find((p) => p.id === s.pairId);
  if (!pair) throw new Error(`Unknown pair ${s.pairId}`);
  return { scenario: s, pair, trigger, travel: travelIn(s.pairId, s.start, s.length) };
});

// The session loaded in the Player at the end of the page.
export const firstReplay = { pairId: "EURUSD", start: "2024-01-02", length: 60 };

const src = {
  sec: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/foreign",
  cftc8: "https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html",
  cftcCheck: "https://www.cftc.gov/check",
  basic: "https://www.nfa.futures.org/basicnet/",
  fcaChecker: "https://www.fca.org.uk/consumers/fca-firm-checker",
  fcaCfd: "https://www.fca.org.uk/firms/contract-for-differences",
  boe: "https://www.bankofengland.co.uk/explainers/who-sets-exchange-rates",
  nyfed: "https://www.newyorkfed.org/fxc/about",
  bisPreliminary: "https://www.bis.org/statistics/rpfx25_fx.htm",
  bisRevised: "https://www.bis.org/publications/qr-202512/global-fx-markets-when-hedging-takes-centre-stage",
  glossary: "https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CFTCGlossary/index.htm",
  esma: "https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors",
  fcaRule: "https://www.fca.org.uk/publications/policy-statements/ps19-18-restricting-contract-difference-products-sold-retail-clients",
  cfr59: "https://www.law.cornell.edu/cfr/text/17/5.9",
  cfr55: "https://www.law.cornell.edu/cfr/text/17/5.5",
  cftcCount: "https://www.cftc.gov/PressRoom/PressReleases/8566-22",
  fca2025: "https://www.fca.org.uk/publication/discussion/dp25-3.pdf",
  asic: "https://download.asic.gov.au/media/tq0he35c/rep828-published-20-january-2026.pdf",
  snb: "https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2015/pre_20150115/publications0_en/pre_20150115.en.pdf",
  ecb: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
};

export type Chapter = {
  /** Anchor: lowercase, hyphenated, unique on the page. */
  id: string;
  /** The h2, phrased as the question a beginner asks. */
  title: string;
  /** A few words for the track list. */
  short: string;
  body: ReactNode;
  /** Rendered after the text, outside the prose styles. */
  widget?: ReactNode;
  /** Pages that take the chapter further. */
  deeper?: { href: string; label: string }[];
};

export type Term = { term: string; meaning: ReactNode };

const chapters: Chapter[] = [
  {
    id: "what-is-forex",
    title: "What is forex?",
    short: "What forex is",
    body: (
      <>
        <p>
          Forex is short for foreign exchange: swapping one currency for another. Anyone who has changed money for a trip
          abroad has done it. The Bank of England puts the idea in one line:{" "}
          <Ext href={src.boe}>
            &ldquo;An exchange rate is just a price: the price of one country&rsquo;s currency in terms of another
            country&rsquo;s currency.&rdquo;
          </Ext>
        </p>
        <p>
          That price changes all the time, because currencies are bought and sold in enormous amounts. The Bank for
          International Settlements (BIS), which surveys the market every three years, measured turnover of{" "}
          <Ext href={src.bisRevised}>&ldquo;$9.5 trillion per day in April 2025&rdquo;</Ext>. The Federal Reserve Bank of
          New York&rsquo;s Foreign Exchange Committee calls it{" "}
          <Ext href={src.nyfed}>&ldquo;the largest and most liquid marketplace in the global economy&rdquo;</Ext>.
        </p>
        <p>
          There is no building where this happens. The Bank of England describes currency markets as &ldquo;a complex
          network of computers, rather than a physical market, allowing traders to buy and sell currencies 24 hours a
          day&rdquo;.
        </p>
        <p>
          Forex trading, in the sense this page is about, means trying to profit from changes in that price. The US
          Securities and Exchange Commission (SEC) describes it this way:{" "}
          <Ext href={src.sec}>
            &ldquo;Currency traders buy and sell currencies through forex transactions based on how they expect currency
            exchange rates will fluctuate.&rdquo;
          </Ext>
        </p>
        <p>
          One fact should set expectations before anything else. Regulators in Europe, the United Kingdom, the United
          States and Australia have each counted how individual traders do, and each found that most lose money.{" "}
          <a href="#how-risky">Chapter 11</a> has the figures. Nothing on this page is advice to trade, and everything on
          it can be learned on paper.
        </p>
      </>
    ),
  },
  {
    id: "who-trades",
    title: "Who trades currencies, and why?",
    short: "Who trades, and why",
    body: (
      <>
        <p>
          Mostly banks and other financial firms. In the{" "}
          <Ext href={src.bisPreliminary}>BIS survey of April 2025</Ext>, trading between the reporting dealers themselves
          was 46% of turnover and trading with other financial institutions was 50%. Customers outside finance, such as
          companies, were 5%. (The shares are rounded.)
        </p>
        <p>
          Many of them are not betting on anything. The SEC notes that &ldquo;Banks, insurance companies, and other
          financial institutions, as well as large corporations use the forex markets to manage the risks associated with
          fluctuations in currency rates.&rdquo; A company that is paid in dollars and pays its wages in euros has to
          change money whatever it thinks of the rate.
        </p>
        <p>
          People trading for themselves, called retail traders, are a small part of it. The BIS table attributes $242
          billion a day to retail-driven trading, which is {fmtPct(retailShare, 1, false)} of the survey&rsquo;s
          preliminary total.
        </p>
        <p>
          The trading is concentrated in a few financial centres. The United Kingdom handled about 38% of it and the
          United States about 19%, followed by Singapore with 11.8% and Hong Kong with 7.0%. Those centres are in
          different time zones, and the market runs around the clock.
        </p>
        <p>
          A retail trader does not deal in that market directly. You trade with a firm, and{" "}
          <a href="#how-individuals-trade">chapter 10</a> explains what that means.
        </p>
      </>
    ),
    deeper: [{ href: "/guides/who-trades-forex", label: "Who trades forex: the players in the currency market" }],
  },
  {
    id: "currency-pairs",
    title: "How do you read a currency pair?",
    short: "Reading a currency pair",
    body: (
      <>
        <p>
          Currencies are written as three-letter codes: USD for the US dollar, EUR for the euro, JPY for the Japanese
          yen, GBP for the pound sterling. They are always traded in pairs, because, as the SEC puts it, &ldquo;you are
          purchasing one currency with another currency&rdquo;.
        </p>
        <p>A pair is written with a slash, and the number after it is the price of the first currency in units of the second:</p>
        <p className="formula">
          EUR/USD {r4(eurUsd)}
          {"\n"}1 euro costs {r4(eurUsd)} US dollars
        </p>
        <p>
          The first currency, EUR here, is called the base currency. The second, USD, is called the quote currency,
          because the price is quoted in it. At that rate 1,000 euros cost {fmtMoney(1000 * eurUsd)}. (The rate is the
          European Central Bank&rsquo;s reference rate of {asOf}, like every current rate on this page.)
        </p>
        <p>
          When the number rises, the base currency has become more expensive: the euro has gained against the dollar.
          When it falls, the dollar has gained against the euro. A currency never simply &ldquo;goes up&rdquo;. It goes
          up against another one.
        </p>
        <p>
          The direction of the quote matters. USD/JPY at {fmtRate(usdJpy, 2)} means one US dollar costs{" "}
          {fmtRate(usdJpy, 2)} yen, so a rising USD/JPY is a weakening yen. The SEC warns that &ldquo;there are no
          required uniform quoting conventions in the forex market&rdquo;, so check which currency is the base before
          reading anything into a move.
        </p>
        <p>
          The US dollar is in most of the trading. The BIS found it &ldquo;on one side of 89.2% of all trades&rdquo;, and
          these were the most traded pairs in its 2025 survey:
        </p>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">The five most traded currency pairs, April 2025, preliminary</caption>
            <thead>
              <tr>
                <th scope="col">The dollar against</th>
                <th scope="col" className="num">Share of turnover</th>
                <th scope="col">On this site</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">The euro</th>
                <td className="num">21.2%</td>
                <td>
                  <Link href="/pairs/eur-usd">EUR/USD</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">The Japanese yen</th>
                <td className="num">14.3%</td>
                <td>
                  <Link href="/pairs/usd-jpy">USD/JPY</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">The Chinese renminbi</th>
                <td className="num">8.1%</td>
                <td>Not among the pairs here</td>
              </tr>
              <tr>
                <th scope="row">The pound sterling</th>
                <td className="num">7.6%</td>
                <td>
                  <Link href="/pairs/gbp-usd">GBP/USD</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">The Canadian dollar</th>
                <td className="num">5.3%</td>
                <td>
                  <Link href="/pairs/usd-cad">USD/CAD</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Traders call the busiest dollar pairs the majors, pairs without the dollar crosses, and pairs with a less
          traded currency exotics. These are habits of speech and the lists vary from one source to the next.
        </p>
      </>
    ),
    deeper: [{ href: "/pairs", label: `The ${pairs.length} pairs on this site, each with its history` }],
  },
  {
    id: "profit-and-loss",
    title: "How do you make or lose money on a rate?",
    short: "Gaining and losing on a rate",
    body: (
      <>
        <p>By holding a position while the rate moves. There are two directions.</p>
        <ul>
          <li>
            <strong>Buying the pair</strong> (traders say going long) means buying the base currency and paying in the
            quote currency. You gain if the rate rises and lose if it falls.
          </li>
          <li>
            <strong>Selling the pair</strong> (going short) is the reverse: you sell the base currency against the quote
            currency. You gain if the rate falls and lose if it rises.
          </li>
        </ul>
        <p>
          The SEC says the same thing in terms of the currencies: &ldquo;When the value of one currency rises relative to
          another, traders will earn profits if they purchased the appreciating currency, or suffer losses if they sold
          the appreciating currency.&rdquo;
        </p>
        <p>
          The size of the gain or loss is the size of the position multiplied by the change in the rate. Buy{" "}
          {fmtNumber(smallUnits)} euros against dollars at {r4(eurUsd)} and sell them at {r4(eurUsd + hundredPips)}: the
          rate moved {r4(hundredPips)}, and {fmtNumber(smallUnits)} × {r4(hundredPips)} = {fmtMoney(hundredPipsUsd)}. Had
          the rate fallen by the same amount, the result would have been a loss of {fmtMoney(hundredPipsUsd)}. The
          result always comes out in the quote currency.
        </p>
        <p>
          Selling first may sound odd. It is possible because an individual&rsquo;s trade is a contract with a dealer
          (the SEC calls it an &ldquo;off-exchange forex contract&rdquo;), and such a contract can be opened in either
          direction.
        </p>
      </>
    ),
    widget: <QuoteLab pairs={labPairs} asOf={asOf} />,
  },
  {
    id: "pips-and-lots",
    title: "What are pips and lots?",
    short: "Pips and lots",
    body: (
      <>
        <p>
          Rates move in small steps, and traders count the steps in pips. The US Commodity Futures Trading Commission
          (CFTC) defines the word in its glossary:{" "}
          <Ext href={src.glossary}>&ldquo;Pip: The smallest price unit of a commodity or currency.&rdquo;</Ext> By market
          convention one pip is 0.0001 for most pairs and 0.01 for pairs quoted in yen. EUR/USD going from {r4(eurUsd)}{" "}
          to {r4(eurUsd + 0.0001)} has risen one pip. From {r4(eurUsd)} to {r4(eurUsd + 0.005)} is 50 pips.
        </p>
        <p>
          Position sizes are counted in units of the base currency and often named in lots, another convention. One pip
          on each size, in a US dollar account:
        </p>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Lot sizes and the value of one pip in a US dollar account</caption>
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
          The pattern worth remembering: on any pair quoted in dollars, one pip on {fmtNumber(lots[1].units)} units is{" "}
          {fmtMoney(pipOnMini)}, so a move of 50 pips on that position is {fmtMoney(pipOnMini * 50)}. On pairs quoted in
          another currency the pip value has to be converted into the account&rsquo;s currency, which is why the USD/JPY
          column moves with the exchange rate.
        </p>
      </>
    ),
    deeper: [
      { href: "/guides/pips-and-pip-value", label: "What a pip is and what it is worth" },
      { href: "/calculators/pip-value", label: "Pip value calculator" },
    ],
  },
  {
    id: "cost-of-a-trade",
    title: "What does a trade cost?",
    short: "The spread and other costs",
    body: (
      <>
        <p>
          A dealer shows two prices for every pair. The SEC: &ldquo;the &lsquo;ask&rsquo; is a price that represents how
          much you will need to spend in order to purchase a currency, and the &lsquo;bid&rsquo; is a price that
          represents the (lower) amount that you will receive if you sell the currency.&rdquo; The gap between the two is
          the spread, and in the SEC&rsquo;s words &ldquo;it represents an inherent cost of trading&rdquo;.
        </p>
        <p>
          You buy at the higher price and sell at the lower one, so every position starts a little behind. With a spread
          of 1 pip, opening and closing {fmtNumber(lot)} units of EUR/USD costs {fmtMoney(spreadCost(lot))}, and{" "}
          {fmtNumber(smallUnits)} units costs {fmtMoney(spreadCost(smallUnits))}.
        </p>
        <p>
          The spread is not the only cost. &ldquo;Some dealers charge a per-trade commission, while others charge a
          mark-up by widening the spread&rdquo;, the SEC says, and a trade advertised as &ldquo;commission-free&rdquo; is
          not free. The CFTC counts{" "}
          <Ext href={src.cftc8}>&ldquo;financing charges, fees, and other expenses&rdquo;</Ext> among the things that
          decide whether a customer ends up ahead.
        </p>
        <p>
          The Player on this site assumes a spread that you can change: {spreadOf("major")} pip on the major pairs,{" "}
          {spreadOf("cross")} on the crosses and {spreadOf("exotic")} on {exoticLabels}. It does not model commissions
          or the financing of positions held overnight, and says so.
        </p>
      </>
    ),
    deeper: [{ href: "/methodology", label: "How the Player works: every rule and what it leaves out" }],
  },
  {
    id: "leverage-and-margin",
    title: "What are leverage and margin?",
    short: "Leverage and margin",
    body: (
      <>
        <p>
          Currency moves are small. During {lastFullYear} the reference rate for EUR/USD changed by{" "}
          {fmtNumber(avgDailyPips, 0)} pips from one day to the next on average, which is about{" "}
          {fmtPct(avgDailyShare, 2, false)} of the rate.
        </p>
        <p>
          So that small moves amount to something, dealers let a customer hold a position much larger than the money
          deposited. The SEC: &ldquo;Leverage entails using a relatively small amount of capital to buy currency worth
          many times the value of that capital.&rdquo; The deposit that backs the position is called margin. The
          CFTC&rsquo;s example: &ldquo;a 2 percent margin requirement means you could open a $100,000 position with only
          $2,000 in your account.&rdquo;
        </p>
        <p>
          Regulators cap it for retail accounts. The limit on major currency pairs is{" "}
          <Ext href={src.esma}>30:1 under the measures the EU agreed in 2018</Ext> and{" "}
          <Ext href={src.fcaRule}>under the UK rule</Ext>, and <Ext href={src.cfr59}>50:1 in the United States</Ext>,
          which is the 2% of the CFTC&rsquo;s example.
        </p>
        <p>
          Leverage does not change what a pip is worth. It changes how large a position an account can carry, and so how
          fast the account can be emptied. {fmtNumber(lot)} units of EUR/USD is a position of {fmtMoney(notional, "USD", 0)}.
          At 30:1 it needs {fmtMoney(margin30)} of margin. A move of 1% in the rate changes its value by{" "}
          {fmtMoney(onePercent)}, which is {fmtPct(onePercentOfMargin, 0, false)} of that margin.
        </p>
        <p>
          The SEC&rsquo;s warning: &ldquo;With leverage, even a small move against your position could wipe out your
          entire investment. You may also be liable for additional losses beyond your initial deposit, depending on your
          agreement with the dealer.&rdquo; Under the EU measures and the UK rule a retail client cannot lose more than
          the funds in the trading account. The risk statement that US dealers must give says in capitals that{" "}
          <Ext href={src.cfr55}>&ldquo;you may lose more than you deposit&rdquo;</Ext>.
        </p>
      </>
    ),
    deeper: [
      { href: "/guides/leverage-and-margin", label: "Leverage and margin: the limits and the close-out" },
      { href: "/calculators/margin", label: "Margin calculator" },
    ],
  },
  {
    id: "limiting-a-loss",
    title: "How do traders limit a loss?",
    short: "Stops, targets and position size",
    body: (
      <>
        <p>With two decisions made before the trade: where to get out, and how much to hold.</p>
        <p>
          A <strong>stop</strong> (or stop-loss) is an instruction to close the position if the rate reaches a level you
          choose. A <strong>target</strong> (or take-profit) does the same on the winning side. In the Player every trade
          has a stop, set as a distance in pips, and a target is optional.
        </p>
        <p>
          The <strong>position size</strong> then follows from the stop. Decide what share of the account you accept
          losing on the trade, and divide by the distance to the stop:
        </p>
        <p className="formula">units = money at risk ÷ (stop in pips × pip size)</p>
        <p>
          With an account of {fmtMoney(START_BALANCE, "USD", 0)}, 1% at risk is {fmtMoney(sizing.riskAmount)}. With a
          stop 50 pips away on EUR/USD, that is {fmtMoney(sizing.riskAmount)} ÷ (50 × 0.0001) ={" "}
          {fmtNumber(sizing.unitsMicro)} units. If the stop is filled at its level the loss is{" "}
          {fmtMoney(sizing.riskAmount)}, whatever the leverage. (For a pair that is not quoted in the account&rsquo;s
          currency the sum has one more term, and the calculator below handles it.)
        </p>
        <p>
          Traders call that planned loss 1R and count results in multiples of it. A trade that makes twice what it risked
          is +2R, and one stopped at its level is −1R.
        </p>
        <p>
          A stop is an instruction, not a guarantee. It closes the trade at the next available price, and that price can
          be far beyond the level. On {fmtDate(francDay)} the{" "}
          <Ext href={src.snb}>Swiss National Bank ended the minimum rate</Ext> it had held for the euro against the
          franc, and the euro&rsquo;s reference rate was {dayMoveText("EURCHF", francDay, { abs: true })} lower than
          the day before. In the Player, a buyer of EUR/CHF on {fmtDate(franc.entryDate)} who risked 1% with a stop 100
          pips away is closed at {fmtRate(francTrade.exitPrice, franc.pair.decimals)} for {fmtMoney(francTrade.pnl)},
          which is {fmtR(francTrade.r)}: about {fmtNumber(Math.abs(francTrade.r), 0)} times the planned loss.
        </p>
      </>
    ),
    deeper: [
      { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out: sizing a position" },
      { href: "/calculators/position-size", label: "Position size calculator" },
      { href: "/scenarios/swiss-franc-2015", label: "Replay the Swiss franc in January 2015" },
    ],
  },
  {
    id: "what-moves-rates",
    title: "What moves exchange rates?",
    short: "What moves exchange rates",
    body: (
      <>
        <p>
          Supply and demand. The Bank of England says of its own currency that the rate &ldquo;is decided by supply and
          demand&rdquo;: when more money wants to buy a currency than to sell it, its price rises.
        </p>
        <p>
          What shifts that balance is a longer list, and interest rates come up again and again. The Bank of England:
          &ldquo;Typically, if Bank Rate goes up, so does the strength of the pound. This is because higher interest
          rates in the UK lead investors to demand more pounds relative to other currencies.&rdquo;
        </p>
        <p>
          The rest is easiest to see in episodes. Each of these is written up from primary sources on this site and can
          be replayed one day at a time. The last column is how far the lowest daily rate in the replay was below
          the highest.
        </p>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Eight episodes in currency history, what set each off and how far the rate travelled</caption>
            <thead>
              <tr>
                <th scope="col">Episode</th>
                <th scope="col">What set it off</th>
                <th scope="col">Pair</th>
                <th scope="col" className="num">High to low</th>
              </tr>
            </thead>
            <tbody>
              {episodes.map(({ scenario, pair, trigger, travel }) => (
                <tr key={scenario.slug}>
                  <th scope="row" className="min-w-[11rem]">
                    <Link href={scenarioPath(scenario)}>{scenario.short}</Link>
                  </th>
                  <td className="min-w-[14rem]">{trigger}</td>
                  <td translate="no">{pair.label}</td>
                  <td className="num">{fmtPct(travel, 1, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Explaining a move afterwards is much easier than seeing it coming. This site explains past moves and makes no
          forecasts.
        </p>
      </>
    ),
    deeper: [{ href: "/scenarios", label: "All eight scenarios, loaded and ready to replay" }],
  },
  {
    id: "how-individuals-trade",
    title: "How does an individual actually trade?",
    short: "How an individual trades",
    body: (
      <>
        <p>
          Through a firm. The SEC lists three routes: currency futures on a regulated
          futures exchange, currency options on a regulated securities exchange, and the off-exchange market, where
          &ldquo;an individual investor trades directly with a counterparty, such as a forex broker or dealer; there is
          no exchange or central clearinghouse&rdquo;.
        </p>
        <p>The CFTC spells out what the third route means:</p>
        <ul>
          <li>
            &ldquo;You are trading against the dealer.&rdquo; &ldquo;When you buy, your dealer is the seller; when you
            sell, your dealer is the buyer.&rdquo;
          </li>
          <li>
            &ldquo;The dealer controls the trading platform&rdquo;, including the prices on your screen.
          </li>
          <li>You can only close a position with the same dealer, at the prices it offers.</li>
        </ul>
        <p>
          In the United Kingdom the regulator groups retail{" "}
          <Ext href={src.fcaCfd}>&ldquo;rolling spot foreign exchange (FX)&rdquo;</Ext> with contracts for difference
          (CFDs), which it calls &ldquo;high-risk products, which are not suitable for all retail consumers&rdquo;. The
          European and British leverage limits in <a href="#leverage-and-margin">chapter 7</a> are rules about CFDs.
        </p>
        <p>
          Because the firm is the other side of every trade, which firm it is matters more than anything on the chart.
          Regulators keep registers that anyone can search: the{" "}
          <Ext href={src.fcaChecker}>FCA Firm Checker</Ext> in the UK, and in the US the{" "}
          <Ext href={src.basic}>National Futures Association&rsquo;s BASIC database</Ext>, which the{" "}
          <Ext href={src.cftcCheck}>CFTC tells customers to use</Ext> before anything else. The CFTC&rsquo;s reason:
          &ldquo;Registration alone may not protect you from fraud, but most frauds are conducted by unregistered dealers
          and individuals.&rdquo;
        </p>
        <p>The same advisory lists warning signs of fraud. Among them:</p>
        <ul>
          <li>someone who approaches you on social media, a dating app or a messaging app and wants to discuss forex;</li>
          <li>&ldquo;Promising outsized and often guaranteed returns in a short amount of time&rdquo;;</li>
          <li>leverage higher than the law allows;</li>
          <li>&ldquo;Accepting only bitcoin, ethereum, or other digital assets as payment&rdquo;.</li>
        </ul>
        <p>
          And one rule: &ldquo;You should never have to pay more money to get your money back.&rdquo; This site has no
          links to brokers and recommends none.
        </p>
      </>
    ),
    deeper: [{ href: "/guides/leverage-and-margin", label: "The rules that protect retail accounts, and their limits" }],
  },
  {
    id: "how-risky",
    title: "How risky is forex trading?",
    short: "How risky it is",
    body: (
      <>
        <p>Risky enough that most people who try it lose money. Four regulators have counted, and each found the same thing:</p>
        <ul>
          <li>
            European Union, 2018:{" "}
            <Ext href={src.esma}>&ldquo;74-89% of retail accounts typically lose money on their investments&rdquo;</Ext>{" "}
            in CFDs.
          </li>
          <li>
            United States, 2022:{" "}
            <Ext href={src.cftcCount}>
              &ldquo;about one-third of customers at registered OTC forex dealers made a profit, while two-thirds lost
              money&rdquo;
            </Ext>
            .
          </li>
          <li>
            United Kingdom:{" "}
            <Ext href={src.fca2025}>
              &ldquo;In 2022, we found that approximately 80% of customers lose money when investing in CFDs.&rdquo;
            </Ext>
          </li>
          <li>
            Australia, 2023-24: <Ext href={src.asic}>&ldquo;68% of retail clients lost money&rdquo;</Ext>.
          </li>
        </ul>
        <p>
          The earlier chapters describe what a retail trader is up against: a cost on every trade (
          <a href="#cost-of-a-trade">chapter 6</a>), leverage that enlarges losses as much as gains (
          <a href="#leverage-and-margin">chapter 7</a>), stops that a fast market can jump (
          <a href="#limiting-a-loss">chapter 8</a>) and a counterparty whose prices you take (
          <a href="#how-individuals-trade">chapter 10</a>).
        </p>
        <p>
          The SEC&rsquo;s guidance follows from that: &ldquo;The only funds that you should put at risk when speculating
          in foreign currency are those funds that you can afford to lose entirely&rdquo;.
        </p>
        <p>
          A simulator cannot tell you that you would be the exception. A good session here has no real orders, no
          changing spreads, no financing costs and none of the pressure of real money, and it says nothing about results
          with it.
        </p>
      </>
    ),
    deeper: [
      { href: "/guides/how-many-forex-traders-lose-money", label: "How many retail forex traders lose money: six official counts" },
      { href: "/guides/drawdown-and-recovery", label: "Drawdown and what it takes to recover" },
    ],
  },
  {
    id: "how-to-start",
    title: "How do you start?",
    short: "How to start, on paper",
    body: (
      <>
        <p>
          On paper. Everything above can be practised without an account, a deposit or a download, and that is the only
          kind of start this site suggests.
        </p>
        <ol>
          <li>
            <strong>Watch a rate move.</strong> In <a href="#first-replay">the Player below</a>, leave the order ticket
            alone, press play and watch EUR/USD for a few weeks of its history. Say what each rise and fall means for the
            euro and for the dollar until it is automatic.
          </li>
          <li>
            <strong>Place a paper trade sized by risk.</strong> Set the risk to 1% and choose a stop. The ticket shows the
            units, the margin and the money at risk before you buy or sell.
          </li>
          <li>
            <strong>Finish the session and read the report.</strong> It gives the result in money and in R, the win rate
            and the largest drawdown.{" "}
            <Link href="/guides/reading-your-session-report">How to read your session report</Link> explains each line.
          </li>
          <li>
            <strong>Replay a shock.</strong> Load{" "}
            <Link href="/scenarios/swiss-franc-2015">the Swiss franc in January 2015</Link> and see for yourself what a
            jump does to a stop.
          </li>
          <li>
            <strong>Switch on blind mode.</strong> It hides the dates and starts at a random point, so you cannot trade
            from memory of what happened next.
          </li>
          <li>
            <strong>Keep notes.</strong> What you saw, what you did and what the report said. One session is a small
            sample, and notes are what make the tenth session more useful than the first.
          </li>
        </ol>
        <p>
          Replay is one of three ways to practise without money. A broker&rsquo;s demo account and a written rule tested
          against history are the others, and{" "}
          <Link href="/guides/practise-forex-without-money">how to practise forex trading without risking money</Link>{" "}
          compares them. For prices within the day, which this site does not have,{" "}
          <Link href="/guides/forex-replay-tools-compared">forex replay tools compared</Link> lists what other tools
          offer.
        </p>
        <h3>If you ever consider trading with money</h3>
        <p>
          This site does not suggest it, and practice on paper does not prepare anyone for it fully. What the regulators
          quoted on this page tell people to do first:
        </p>
        <ul>
          <li>Look the firm up in the regulator&rsquo;s register before sending it anything.</li>
          <li>
            Read the firm&rsquo;s own figure. Providers in the EU and the UK must state the percentage of their retail
            accounts that lose money in their risk warning, and US dealers must give the percentage of profitable
            accounts to anyone who asks.
          </li>
          <li>
            Compare what firms charge. The SEC: &ldquo;check with several different firms and compare their charges as
            well as their services&rdquo;.
          </li>
          <li>Use only money you can afford to lose entirely.</li>
          <li>
            Take advice from someone qualified to give it. The SEC tells investors to &ldquo;consult a financial adviser
            knowledgeable in forex trading&rdquo; before any decision.
          </li>
        </ul>
      </>
    ),
    deeper: [
      { href: "/guides/practise-forex-without-money", label: "How to practise forex trading without risking money" },
      { href: "/guides/what-is-bar-replay", label: "What bar replay is and how to practise with it" },
    ],
  },
];

const glossary: Term[] = [
  { term: "Ask", meaning: "The price at which you can buy: the higher of the two prices a dealer shows." },
  { term: "Base currency", meaning: "The first currency in a pair, the one being priced. In EUR/USD it is the euro." },
  { term: "Bid", meaning: "The price at which you can sell: the lower of the two prices a dealer shows." },
  {
    term: "Close-out",
    meaning: (
      <>
        The dealer closing a position because the account no longer covers enough of its margin.{" "}
        <Link href="/guides/leverage-and-margin">Leverage and margin</Link> has the rules.
      </>
    ),
  },
  { term: "Cross", meaning: "A pair without the US dollar, such as EUR/GBP." },
  {
    term: "Drawdown",
    meaning: (
      <>
        The fall from an account&rsquo;s highest value to a later low.{" "}
        <Link href="/guides/drawdown-and-recovery">Drawdown and recovery</Link> works through it.
      </>
    ),
  },
  { term: "Equity", meaning: "The account balance plus the result of any position still open." },
  { term: "Exchange rate", meaning: "The price of one currency in units of another." },
  {
    term: "Expectancy",
    meaning: (
      <>
        The average result per trade, usually counted in R.{" "}
        <Link href="/guides/risk-reward-and-win-rate">Risk-reward and win rate</Link> shows the arithmetic.
      </>
    ),
  },
  { term: "Leverage", meaning: "How large a position may be held for each unit of margin, written as a ratio such as 30:1." },
  { term: "Long", meaning: "Having bought the pair. A long position gains when the rate rises." },
  { term: "Lot", meaning: "A name for a position size. By convention a standard lot is 100,000 units, a mini lot 10,000 and a micro lot 1,000." },
  { term: "Margin", meaning: "The money set aside in the account to hold a position." },
  { term: "Pip", meaning: "The unit rates are counted in: by convention 0.0001 for most pairs and 0.01 for pairs quoted in yen." },
  { term: "Quote currency", meaning: "The second currency in a pair, the one the price and the result of a trade are expressed in." },
  { term: "R", meaning: "The amount put at risk on a trade. Results are counted in multiples of it, such as +2R or −1R." },
  { term: "Short", meaning: "Having sold the pair. A short position gains when the rate falls." },
  { term: "Spot", meaning: "The exchange of one currency for another at today’s price." },
  { term: "Spread", meaning: "The gap between the bid and the ask. It is a cost of every trade." },
  { term: "Stop", meaning: "An instruction to close a position if the rate reaches a chosen level. It is filled at the next available price, which can be beyond the level." },
  { term: "Target", meaning: "An instruction to close a position in profit at a chosen level." },
];

const faq: FaqItem[] = [
  {
    question: "What is forex trading in simple terms?",
    answer:
      "Exchanging one currency for another in the hope that the rate moves your way. A trader who buys EUR/USD gains if the euro rises against the dollar and loses if it falls. Most of the market is banks and other financial firms; individuals trade through a dealer.",
  },
  {
    question: "How much money do I need to start?",
    answer: `To practise, none. The Player gives you a paper account of ${fmtMoney(START_BALANCE, "USD", 0)} with no sign-up. For real money, the US Securities and Exchange Commission's guidance is to risk only funds you can afford to lose entirely.`,
  },
  {
    question: "Can a beginner make money trading forex?",
    answer:
      "Some retail traders do and most do not. In counts published by regulators, between about two-thirds and almost nine-tenths of retail accounts lost money. Nothing on this page changes those odds. It explains how the market works so that you can practise without money.",
  },
  {
    question: "Is forex trading legitimate?",
    answer:
      "The currency market is real and very large: about $9.5 trillion changed hands each day in April 2025. Fraud around it is common, though. The US regulator, the CFTC, says most frauds are conducted by unregistered dealers and individuals, and lists approaches on social media and promises of guaranteed returns among the warning signs. Checking a firm in the regulator's register comes first.",
  },
  {
    question: "Which currency pair is best for beginners?",
    answer:
      "No pair is best, and this site recommends none. The dollar against the euro is the most traded pair, with 21.2% of turnover in the 2025 BIS survey. The Player opens on EUR/USD because the European Central Bank publishes that rate directly.",
  },
  {
    question: "When is the forex market open?",
    answer:
      "The Bank of England describes currency markets as a network of computers that lets traders buy and sell 24 hours a day. This site's data has one rate per working day, the European Central Bank's reference rate, so the Player moves one day at a time.",
  },
  {
    question: "Can I use a trading robot or an AI agent?",
    answer:
      "Automated systems are widely used, and the US Securities and Exchange Commission warns that they need specialised knowledge and bring risks of their own: settings that are misunderstood, incorrect data that leads to unintended trades, and trading faster than anyone can check. A system can be tested against past rates before it is trusted with anything, and doing well on the past does not show that it will do well later.",
  },
];

const sources: Source[] = [
  { label: "US Securities and Exchange Commission: Foreign Currency Exchange (Forex) Trading For Individual Investors", url: src.sec },
  { label: "CFTC customer advisory: Eight Things You Should Know Before Trading Forex", url: src.cftc8 },
  { label: "Bank of England: Who sets exchange rates?", url: src.boe },
  { label: "Federal Reserve Bank of New York: about the Foreign Exchange Committee", url: src.nyfed },
  { label: "BIS Triennial Survey 2025, preliminary results: shares by counterparty, currency, pair and centre", url: src.bisPreliminary },
  { label: "BIS Quarterly Review, December 2025: revised turnover of $9.5 trillion per day", url: src.bisRevised },
  { label: "CFTC Glossary: definition of a pip", url: src.glossary },
  { label: "ESMA: agreed measures on CFDs for retail investors, and the share of accounts that lose", url: src.esma },
  { label: "FCA PS19/18: restricting contract for difference products sold to retail clients", url: src.fcaRule },
  { label: "17 CFR 5.9: security deposits for retail forex transactions (United States)", url: src.cfr59 },
  { label: "17 CFR 5.5: the risk disclosure statement and quarterly account figures (United States)", url: src.cfr55 },
  { label: "FCA: contracts for difference, including rolling spot foreign exchange", url: src.fcaCfd },
  { label: "FCA Firm Checker", url: src.fcaChecker },
  { label: "CFTC: check registration and backgrounds before you trade", url: src.cftcCheck },
  { label: "National Futures Association: BASIC database", url: src.basic },
  { label: "CFTC, 2 August 2022: two-thirds of customers at registered forex dealers lost money", url: src.cftcCount },
  { label: "FCA discussion paper DP25/3, December 2025: approximately 80% of customers lose money in CFDs", url: src.fca2025 },
  { label: "ASIC Report 828: 68% of retail clients lost money in 2023-24", url: src.asic },
  { label: "Swiss National Bank, 15 January 2015: the minimum exchange rate is discontinued", url: src.snb },
  { label: "European Central Bank: euro foreign exchange reference rates (the rates behind every figure)", url: src.ecb },
];

export const forex101 = {
  path: "/forex-101",
  /** The h1. */
  title: "Forex 101: currency trading explained from zero",
  /** The <title>, without the site name. */
  metaTitle: "Forex 101: how currency trading works, from zero",
  description:
    "Forex explained from scratch in twelve short chapters: currency pairs, pips, lots, spread, leverage, risk, and how to start practising without money.",
  summary:
    "A beginner's course in twelve chapters: what the currency market is, how to read a pair, pips, lots, costs, leverage, what moves rates, the risks, and how to start on paper.",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Forex is the exchange of one currency for another, and the exchange rate is the price. This page explains the whole
      subject from zero in twelve short chapters, with real rates in every example, and ends with a chart you can
      practise on. No account, no money and no prior knowledge needed.
    </>
  ),
  keyPoints: [
    <>
      An exchange rate is a price. EUR/USD at {r4(eurUsd)} means one euro costs {r4(eurUsd)} US dollars (the European
      Central Bank&rsquo;s reference rate of {asOf}).
    </>,
    <>
      About $9.5 trillion of currency changed hands each day in April 2025, almost all of it between banks and other
      financial firms.
    </>,
    <>
      Rates are counted in pips: 0.0001 for most pairs and 0.01 for yen pairs. One pip on {fmtNumber(lots[1].units)}{" "}
      units of EUR/USD is {fmtMoney(pipOnMini)}.
    </>,
    <>
      Leverage lets a small deposit hold a large position, and it enlarges losses as much as gains. Retail limits on
      major pairs are 30:1 in the EU and the UK and 50:1 in the US.
    </>,
    <>
      Regulators in the EU, the UK, the US and Australia have each counted, and each found that most retail accounts lose
      money: from two-thirds to almost nine-tenths.
    </>,
  ] as ReactNode[],
  chapters,
  glossary,
  faq,
  sources,
};
