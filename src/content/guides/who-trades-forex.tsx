import Link from "next/link";
import { Ext } from "@/components/ui";
import { fmtPct } from "@/lib/format";
import type { Guide } from "./types";

const sources = {
  preliminary: "https://www.bis.org/statistics/rpfx25_fx.htm",
  revised: "https://www.bis.org/publications/qr-202512/global-fx-markets-when-hedging-takes-centre-stage",
  final: "https://www.bis.org/statistics/rpfx25.htm",
  survey2013: "https://www.bis.org/publications/qr-201312/anatomy-global-fx-market-through-lens-2013-triennial-survey",
  cftc: "https://www.cftc.gov/PressRoom/PressReleases/8566-22",
};

// The BIS gives "retail-driven" turnover in dollars but no share; this is that figure
// divided by the preliminary total, both in billions of dollars a day.
const retailBillions = 242;
const totalBillions = 9_600;
const retailShare = (retailBillions / totalBillions) * 100;

export const guide: Guide = {
  slug: "who-trades-forex",
  title: "Who trades forex: the players in the currency market",
  description:
    "The currency market turned over about $9.6 trillion a day in April 2025. Who trades, in what, where, and how small the retail share is, from the BIS survey.",
  summary: "Dealers and other financial institutions account for almost all of a market of about $9.6 trillion a day. Retail trading is a few percent.",
  topic: "market",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Almost all currency trading is done by banks and other financial institutions with each other. The Bank for
      International Settlements measured about $9.6 trillion a day in April 2025, and trading it attributes to retail
      customers was a few percent of that. A retail trader deals with a provider, not with this market directly.
    </>
  ),
  keyPoints: [
    <>Turnover in currency markets averaged $9.6 trillion a day in April 2025 on the BIS&rsquo;s preliminary figures, 28% more than in 2022. The revised figure is $9.5 trillion.</>,
    <>Trading between reporting dealers was 46% of turnover and trading with other financial institutions 50%. Customers outside finance were 5%.</>,
    <>Spot trades, the kind a retail trader thinks of, were 31% of turnover. Foreign exchange swaps were the largest part at 42%.</>,
    <>The US dollar was on one side of 89.2% of all trades, and the dollar against the euro was the most traded pair at 21.2%.</>,
    <>Four centres handled 75% of trading: the United Kingdom, the United States, Singapore and Hong Kong.</>,
  ],
  sections: [
    {
      id: "size",
      title: "How big is the currency market?",
      body: (
        <>
          <p>
            Every three years the Bank for International Settlements (BIS) asks central banks around the world to survey
            their dealers. The survey of April 2025 found turnover of{" "}
            <Ext href={sources.preliminary}>
              &ldquo;$9.6 trillion per day in April 2025&rdquo;, &ldquo;up 28% from $7.5 trillion&rdquo;
            </Ext>{" "}
            three years earlier. Those were preliminary results. The BIS later{" "}
            <Ext href={sources.revised}>revised the figure</Ext> to &ldquo;$9.5 trillion per day in April 2025, a 27%
            increase&rdquo;, and the <Ext href={sources.final}>final results</Ext> were released in June 2026. The shares
            quoted below are from the preliminary release.
          </p>
          <p>
            The number is a daily average for one month. It is turnover, not money invested: the same dollar can change
            hands many times in a day.
          </p>
        </>
      ),
    },
    {
      id: "counterparties",
      title: "Who does the trading?",
      body: (
        <>
          <p>The survey sorts every trade by who the reporting dealer traded with.</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Currency turnover by counterparty, April 2025, preliminary</caption>
              <thead>
                <tr>
                  <th scope="col">Counterparty</th>
                  <th scope="col" className="num">Share of turnover</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Other reporting dealers (inter-dealer trading)</th>
                  <td className="num">46%</td>
                </tr>
                <tr>
                  <th scope="row">Other financial institutions</th>
                  <td className="num">50%</td>
                </tr>
                <tr>
                  <th scope="row">Non-financial customers</th>
                  <td className="num">5%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Reporting dealers are the institutions that take part in the survey, for the most part large banks.
            &ldquo;Other financial institutions&rdquo; is the
            BIS&rsquo;s category for financial firms that are not reporting dealers. Non-financial customers are those
            outside finance, such as companies. The shares are rounded, which is why they add to 101%.
          </p>
          <p>
            So the answer to &ldquo;who is on the other side?&rdquo; is, in 96 trades out of 100 by value, a bank or
            another financial firm.
          </p>
        </>
      ),
    },
    {
      id: "instruments",
      title: "What do they trade?",
      body: (
        <>
          <p>
            Less than a third of turnover is spot trading, the exchange of one currency for another at today&rsquo;s
            price. Most of the rest is contracts that fix an exchange for a later date.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Currency turnover by instrument, April 2025, preliminary</caption>
              <thead>
                <tr>
                  <th scope="col">Instrument</th>
                  <th scope="col" className="num">Daily turnover</th>
                  <th scope="col" className="num">Share</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Foreign exchange swaps</th>
                  <td className="num">$4 trillion</td>
                  <td className="num">42%</td>
                </tr>
                <tr>
                  <th scope="row">Spot</th>
                  <td className="num">$3 trillion</td>
                  <td className="num">31%</td>
                </tr>
                <tr>
                  <th scope="row">Outright forwards</th>
                  <td className="num">$1.8 trillion</td>
                  <td className="num">19%</td>
                </tr>
                <tr>
                  <th scope="row">Options</th>
                  <td className="num"><span className="sr-only">not given</span></td>
                  <td className="num">7%</td>
                </tr>
                <tr>
                  <th scope="row">Currency swaps</th>
                  <td className="num"><span className="sr-only">not given</span></td>
                  <td className="num">about 2%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The exchange rates on this site are the European Central Bank&rsquo;s reference rates, which record where
            each currency stood against the euro on a given afternoon.{" "}
            <Link href="/methodology">How the Player works</Link> explains what they are and are not.
          </p>
        </>
      ),
    },
    {
      id: "currencies",
      title: "Which currencies and pairs are traded most?",
      body: (
        <>
          <p>
            The US dollar was &ldquo;on one side of 89.2% of all trades&rdquo;. The euro was in 28.9%, the yen in 16.8%,
            sterling in 10.2% and the renminbi in 8.5%. Because every trade involves two currencies, these shares add up
            to 200% across all currencies, not 100%.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">The five most traded currency pairs, April 2025, preliminary</caption>
              <thead>
                <tr>
                  <th scope="col">Pair, as the BIS names it</th>
                  <th scope="col" className="num">Share of turnover</th>
                  <th scope="col">On this site</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">USD/EUR</th>
                  <td className="num">21.2%</td>
                  <td>
                    <Link href="/pairs/eur-usd">EUR/USD</Link>
                  </td>
                </tr>
                <tr>
                  <th scope="row">USD/JPY</th>
                  <td className="num">14.3%</td>
                  <td>
                    <Link href="/pairs/usd-jpy">USD/JPY</Link>
                  </td>
                </tr>
                <tr>
                  <th scope="row">USD/CNY</th>
                  <td className="num">8.1%</td>
                  <td>Not included</td>
                </tr>
                <tr>
                  <th scope="row">USD/GBP</th>
                  <td className="num">7.6%</td>
                  <td>
                    <Link href="/pairs/gbp-usd">GBP/USD</Link>
                  </td>
                </tr>
                <tr>
                  <th scope="row">USD/CAD</th>
                  <td className="num">5.3%</td>
                  <td>
                    <Link href="/pairs/usd-cad">USD/CAD</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The BIS writes every pair with the dollar first. Traders write the euro and the pound first by convention,
            so USD/EUR in the survey is the pair quoted as EUR/USD. All <Link href="/pairs">14 pairs on this site</Link>{" "}
            have a history page.
          </p>
        </>
      ),
    },
    {
      id: "where",
      title: "Where does the trading happen?",
      body: (
        <>
          <p>
            There is no central exchange: currencies are traded over the counter, between the parties to each trade, and
            the survey reports turnover by the country in which it is traded. Four centres &ldquo;accounted for 75%&rdquo; of turnover: the United
            Kingdom with approximately 38%, the United States with approximately 19%, Singapore with 11.8% and Hong Kong
            with 7.0%.
          </p>
        </>
      ),
    },
    {
      id: "retail",
      title: "Where does a retail trader fit in?",
      body: (
        <>
          <p>
            At the edge. The 2025 survey&rsquo;s tables put &ldquo;retail-driven&rdquo; turnover at ${retailBillions}{" "}
            billion a day. The BIS does not state a share; dividing by the preliminary total gives about{" "}
            {fmtPct(retailShare, 1, false)}. The last time the BIS gave a share itself, in its{" "}
            <Ext href={sources.survey2013}>analysis of the 2013 survey</Ext>, it wrote that &ldquo;retail trading accounted
            for 3.5% and 3.8% of total and spot turnover, respectively&rdquo;.
          </p>
          <p>
            A retail trader does not trade in the inter-dealer market. In the US the counterparty is one of the{" "}
            <Ext href={sources.cftc}>registered forex dealers</Ext> the CFTC supervises. In the EU and the UK, leveraged
            currency trading reaches retail clients as contracts for difference sold by a provider, which is the product
            the regulators&rsquo; leverage limits and loss statistics are about.
          </p>
          <p>
            Two things follow. A retail order is far too small to move a price, so a retail trader takes the price
            offered. And the people on the other side of the market are, for the most part, institutions that trade
            currencies as their business. What happens to retail accounts in that setting is counted in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>. To
            see how the pairs in the table have moved, open one in the <Link href="/">Player</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "How big is the forex market?",
      answer:
        "About $9.6 trillion a day in April 2025 on the preliminary results of the BIS Triennial Survey, up 28% from $7.5 trillion in 2022. The BIS later revised the 2025 figure to $9.5 trillion a day.",
    },
    {
      question: "Who are the main participants in the forex market?",
      answer:
        "Dealers and other financial institutions. In April 2025, trading between reporting dealers was 46% of turnover, trading with other financial institutions 50%, and trading with non-financial customers 5%, on the BIS's preliminary figures.",
    },
    {
      question: "What share of forex trading is retail?",
      answer: `A few percent. The 2025 BIS survey tables show retail-driven turnover of $${retailBillions} billion a day, which is about ${fmtPct(retailShare, 1, false)} of the preliminary total by arithmetic. In its 2013 survey the BIS put retail trading at 3.5% of total turnover.`,
    },
    {
      question: "What is the most traded currency pair?",
      answer:
        "The US dollar against the euro, with 21.2% of turnover in April 2025, followed by the dollar against the yen at 14.3% and the dollar against the renminbi at 8.1%, on the BIS's preliminary figures.",
    },
  ],
  sources: [
    { label: "BIS Triennial Central Bank Survey 2025: foreign exchange turnover, preliminary results", url: sources.preliminary },
    { label: "BIS Quarterly Review, December 2025: global FX markets (revised turnover)", url: sources.revised },
    { label: "BIS Triennial Central Bank Survey 2025: final results", url: sources.final },
    { label: "BIS Quarterly Review, December 2013: the anatomy of the global FX market (retail share)", url: sources.survey2013 },
    { label: "CFTC, 2 August 2022: customers at registered OTC forex dealers", url: sources.cftc },
  ],
  related: [
    { href: "/guides/how-many-forex-traders-lose-money", label: "How many retail forex traders lose money" },
    { href: "/pairs", label: "The 14 pairs and their histories" },
    { href: "/guides/leverage-and-margin", label: "Leverage and margin" },
    { href: "/", label: "Replay a pair in the Player" },
  ],
};
