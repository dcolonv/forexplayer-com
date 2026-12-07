import Link from "next/link";
import { Ext } from "@/components/ui";
import { marginRequired, pipValue } from "@/lib/calc";
import { CLOSE_OUT_LEVEL, requiredMargin, sizeUnits, START_BALANCE } from "@/lib/engine";
import { change, changeText, pipsText, rate, rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtRate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import type { Guide } from "./types";

// Every figure below is computed here, from the dataset or by the site's own functions.
const eurusd = dataset.perEuro.USD;
const lot = 100_000;
const marginAt = (leverage: number) => marginRequired({ units: lot, baseToAccount: eurusd, leverage });
const notional = lot * eurusd;
const pipUsd = pipValue({ units: lot, pip: 0.0001, quoteToAccount: 1 });
const closeOutEquity = CLOSE_OUT_LEVEL * marginAt(30);
const lossToCloseOut = START_BALANCE - closeOutEquity;
const pipsToCloseOut = lossToCloseOut / pipUsd;
const fullMoveToCloseOut = (CLOSE_OUT_LEVEL / 30) * 100;

const francMove = Math.abs(change("EURCHF", "2015-01-14", "2015-01-15"));
const francLossAtFull = (francMove / 100) * 30 * START_BALANCE;

const sizingRate = rate("EURUSD", "2020-03-02");
const sizingUnits = sizeUnits(START_BALANCE * 0.01, 150, 0.0001, 1).units;
const sizingMargin = requiredMargin(sizingUnits, sizingRate, 1, 30);
const sizingNotional = sizingUnits * sizingRate;

const sources = {
  esma2018: "https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors",
  esmaStart: "https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options",
  esmaEnd: "https://www.esma.europa.eu/press-news/esma-news/esma-ceases-renewal-product-intervention-measures-relating-contracts",
  fca: "https://www.fca.org.uk/publications/policy-statements/ps19-18-restricting-contract-difference-products-sold-retail-clients",
  cfr59: "https://www.law.cornell.edu/cfr/text/17/5.9",
  cfr55: "https://www.law.cornell.edu/cfr/text/17/5.5",
  nfa: "https://www.nfa.futures.org/rulebooksql/rules.aspx?Section=7&RuleID=SECTION%2012",
  snb: "https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2015/pre_20150115/publications0_en/pre_20150115.en.pdf",
};

export const guide: Guide = {
  slug: "leverage-and-margin",
  metaTitle: "Leverage and margin: the limits and the close-out",
  title: "Leverage and margin: what the limits are and what a close-out is",
  description:
    "Retail forex leverage is capped at 30:1 on major pairs in the EU and UK and 50:1 in the US. How margin works, and why a close-out does not cap a loss.",
  summary: "The retail leverage limits in the EU, the UK and the US, how margin is worked out, and what a 50% close-out does and does not protect.",
  topic: "risk",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Leverage is how large a position you may hold for each unit of your own money, and margin is the money set aside to
      hold it. For retail accounts the ceiling is 30:1 on major currency pairs under the EU and UK rules and 50:1 under
      the US rule. A position is closed for you when the account falls to half the margin it needs, but a fast market can
      take more than that before the close happens.
    </>
  ),
  keyPoints: [
    <>Margin is the position&rsquo;s value divided by the leverage: at 30:1 it is 3.33% of the position, at 50:1 it is 2%.</>,
    <>
      EU measures agreed in 2018 set 30:1 for major currency pairs and 20:1 for the rest, with a close-out at 50% of
      required margin and negative balance protection. The UK rule in force since 1 August 2019 has the same close-out
      and protection.
    </>,
    <>The US rule asks for a deposit of 2% on major pairs and 5% on others, which is 50:1 and 20:1.</>,
    <>
      On 15 January 2015 the euro&rsquo;s reference rate against the Swiss franc was {changeText("EURCHF", "2015-01-14", "2015-01-15", { abs: true })}{" "}
      lower than the day before. A close-out works at the next available price, so it could not stop a loss of that size.
    </>,
    <>Leverage decides the largest position you could open. What a trade can cost is decided by its size and its stop.</>,
  ],
  sections: [
    {
      id: "what-they-are",
      title: "What are leverage and margin?",
      body: (
        <>
          <p>
            A leveraged account lets you hold a position worth more than the money in it. The provider asks for a deposit
            against each position, called margin, and the ratio between the position and that deposit is the leverage.
          </p>
          <p className="formula">margin = position size × price of the base currency in your account currency ÷ leverage</p>
          <p>
            Take one standard lot of EUR/USD, which is 100,000 euros. At the reference rate of {fmtRate(eurusd, 4)} on{" "}
            {fmtDate(dataset.lastDate)} that position is worth {fmtMoney(notional)}. The margin for it depends only on
            the leverage:
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Margin for 100,000 EUR/USD at different leverage</caption>
              <thead>
                <tr>
                  <th scope="col">Leverage</th>
                  <th scope="col" className="num">Margin as a share of the position</th>
                  <th scope="col" className="num">Margin for 100,000 EUR/USD</th>
                </tr>
              </thead>
              <tbody>
                {[1, 20, 30, 50].map((leverage) => (
                  <tr key={leverage}>
                    <th scope="row">{leverage}:1</th>
                    <td className="num">{fmtPct(100 / leverage, 2, false)}</td>
                    <td className="num">{fmtMoney(marginAt(leverage))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Margin is not a fee and it is not the most you can lose. It is a part of your own balance that is tied up
            while the position is open. The <Link href="/calculators/margin">margin calculator</Link> does this sum for
            any pair, size and account currency.
          </p>
        </>
      ),
    },
    {
      id: "limits",
      title: "How much leverage can a retail trader get?",
      body: (
        <>
          <p>It depends on where the account is held. Three sets of rules cover most of what a retail trader meets.</p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Retail leverage limits on currency pairs by jurisdiction</caption>
              <thead>
                <tr>
                  <th scope="col">Rule</th>
                  <th scope="col">Major pairs</th>
                  <th scope="col">Other pairs</th>
                  <th scope="col">Can the loss exceed the account?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">EU: ESMA measures on CFDs, 2018</th>
                  <td>30:1</td>
                  <td>20:1</td>
                  <td>No: negative balance protection per account</td>
                </tr>
                <tr>
                  <th scope="row">UK: FCA PS19/18, from 1 August 2019</th>
                  <td colSpan={2}>Between 30:1 and 2:1, depending on the asset</td>
                  <td>No: a client cannot lose more than the funds in the account</td>
                </tr>
                <tr>
                  <th scope="row">US: 17 CFR 5.9</th>
                  <td>50:1 (2% deposit)</td>
                  <td>20:1 (5% deposit)</td>
                  <td>Yes: the required risk statement says so</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3>European Union</h3>
          <p>
            In 2018 the European Securities and Markets Authority agreed limits for contracts for difference (CFDs) sold
            to retail clients:{" "}
            <Ext href={sources.esma2018}>
              &ldquo;30:1 for major currency pairs; 20:1 for non-major currency pairs, gold and major indices&rdquo;
            </Ext>
            . The same decision brought a margin close-out rule &ldquo;at 50% of minimum required margin&rdquo;, negative
            balance protection for each account, and a standard risk warning that states the share of the provider&rsquo;s
            retail accounts that lose money. The measures{" "}
            <Ext href={sources.esmaStart}>applied to CFDs from 1 August 2018</Ext>. They were temporary, and ESMA{" "}
            <Ext href={sources.esmaEnd}>stopped renewing them on 31 July 2019</Ext> because most national regulators had
            by then adopted permanent measures &ldquo;at least as stringent as ESMA&rsquo;s&rdquo;. The limits a trader meets
            in an EU country today are those national rules.
          </p>
          <h3>United Kingdom</h3>
          <p>
            The Financial Conduct Authority made its own rules permanent in{" "}
            <Ext href={sources.fca}>policy statement PS19/18</Ext>, in force for CFDs from 1 August 2019. Firms must
            &ldquo;limit leverage to between 30:1 and 2:1&rdquo;, must close out a customer&rsquo;s position &ldquo;when
            their funds fall to 50% of the margin needed to maintain their open positions&rdquo;, and must &ldquo;guarantee
            a client cannot lose more than the total funds in their trading account&rdquo;.
          </p>
          <h3>United States</h3>
          <p>
            The Commodity Futures Trading Commission&rsquo;s rule on retail forex,{" "}
            <Ext href={sources.cfr59}>17 CFR 5.9</Ext>, sets a security deposit of &ldquo;2% of the notional value of the
            retail forex transaction for major currency pairs and 5%&rdquo; for all other pairs. By arithmetic that is
            50:1 and 20:1. The <Ext href={sources.nfa}>National Futures Association</Ext> names the currencies that
            qualify for 2%: the British pound, the Swiss franc, the Canadian dollar, the Japanese yen, the euro, the
            Australian dollar, the New Zealand dollar, the Swedish krona, the Norwegian krone and the Danish krone.
          </p>
          <p>
            These limits are for retail clients. Providers outside these jurisdictions advertise far higher figures, and
            an account opened with one of them is not covered by the protections above.
          </p>
        </>
      ),
    },
    {
      id: "close-out",
      title: "What is a margin close-out?",
      body: (
        <>
          <p>
            A close-out is the provider closing your positions because the account no longer covers enough of their
            margin. Under the EU measures and the UK rule the trigger is the same: the account&rsquo;s equity, which is
            the balance plus or minus the result of open positions, falls to 50% of the margin those positions need.
          </p>
          <p>
            Worked through with the numbers above: an account of {fmtMoney(START_BALANCE, "USD", 0)} holds 100,000
            EUR/USD at 30:1, so the margin is {fmtMoney(marginAt(30))} and the close-out level is half of that,{" "}
            {fmtMoney(closeOutEquity)}. The position gains or loses {fmtMoney(pipUsd)} for each pip. The account reaches
            the close-out level after a loss of {fmtMoney(lossToCloseOut)}, which is about{" "}
            {fmtNumber(Math.round(pipsToCloseOut))} pips against the position.
          </p>
          <p>
            The more of the account a position uses, the closer that point is. An account that puts its whole balance up
            as margin at 30:1 is closed out after a move of {fmtPct(fullMoveToCloseOut, 2, false)} against it, because
            half the margin is one sixtieth of the position.
          </p>
          <p>
            Providers also use the phrase &ldquo;margin call&rdquo; for a warning sent before this point. The level at
            which a warning is sent is the provider&rsquo;s own choice and differs from one to the next, so read the
            account terms for it.
          </p>
        </>
      ),
    },
    {
      id: "not-a-cap",
      title: "Why does a close-out not cap the loss?",
      body: (
        <>
          <p>
            A close-out is an order to sell or buy at the next price the market offers. When the price moves in steps
            there may be no trade available near the close-out level, and the position is closed far beyond it.
          </p>
          <p>
            The clearest case in this site&rsquo;s data is the Swiss franc. On 15 January 2015 the Swiss National Bank
            announced that it was{" "}
            <Ext href={sources.snb}>&ldquo;discontinuing the minimum exchange rate of CHF 1.20 per euro&rdquo;</Ext>. The
            European Central Bank&rsquo;s reference rate for EUR/CHF was {rateText("EURCHF", "2015-01-14")} on 14 January
            and {rateText("EURCHF", "2015-01-15")} on 15 January, a fall of{" "}
            {changeText("EURCHF", "2015-01-14", "2015-01-15", { abs: true })} from one published rate to the next. A long
            position at 30:1 that used a whole {fmtMoney(START_BALANCE, "USD", 0)} account as margin would have been
            closed out after {fmtPct(fullMoveToCloseOut, 2, false)}. A move of that day&rsquo;s size works out to a loss of
            about {fmtMoney(Math.round(francLossAtFull / 100) * 100, "USD", 0)} on paper, several times the account.
          </p>
          <p>
            This is what negative balance protection is for. Where it applies, the account is set back to zero and the
            provider carries the rest. Where it does not, the difference is a debt. The risk statement that US dealers
            must give under <Ext href={sources.cfr55}>17 CFR 5.5</Ext> says in capitals that &ldquo;you may lose more than
            you deposit&rdquo;.
          </p>
          <p>
            You can replay those days in the <Link href="/scenarios/swiss-franc-2015">Swiss franc scenario</Link>. The
            Player closes a position at the day&rsquo;s published rate, never at the stop or close-out level, so a stop
            placed 100 pips away on 14 January is filled at the next day&rsquo;s rate, {pipsText("EURCHF", "2015-01-14", "2015-01-15")} pips lower.
          </p>
        </>
      ),
    },
    {
      id: "ceiling",
      title: "Does higher leverage mean higher risk?",
      body: (
        <>
          <p>
            Only if you use it. Leverage is a ceiling on position size. The amount a trade can lose in an ordinary market
            is set by how many units you hold and how far away the stop is, and both are your choice.
          </p>
          <p>
            An example from the Player&rsquo;s rules: with {fmtMoney(START_BALANCE, "USD", 0)}, a risk of 1% and a stop
            150 pips away on EUR/USD, the position is {fmtNumber(sizingUnits)} units. At the rate of{" "}
            {fmtRate(sizingRate, 4)} on {fmtDate("2020-03-02")} that position is worth {fmtMoney(sizingNotional)}, less
            than the account itself, and at 30:1 it ties up {fmtMoney(sizingMargin)} of margin. The same trade is
            possible at 5:1 or at 100:1. Changing the leverage changes the margin, not the risk.
          </p>
          <p>
            Where high leverage does harm is in what it permits: positions so large that an ordinary day&rsquo;s move
            reaches the close-out level. Regulators introduced the limits after finding that most retail accounts lost
            money, and the figures are in{" "}
            <Link href="/guides/how-many-forex-traders-lose-money">how many retail forex traders lose money</Link>. Sizing
            from risk first is covered in{" "}
            <Link href="/guides/position-sizing-one-percent-rule">the 1% rule worked out</Link>.
          </p>
        </>
      ),
    },
    {
      id: "in-the-player",
      title: "How does the Player apply these rules?",
      body: (
        <>
          <p>
            The Player starts at 30:1 and closes a position out when equity falls to 50% of its margin, following the
            ESMA measures. If a loss is larger than the account, the balance is set to zero and the session ends, as
            negative balance protection would do. You can change the leverage from 1:1 to 100:1 under &ldquo;Account
            settings and overlays&rdquo; on the order ticket, and the ticket shows the margin a trade needs before you
            place it. The full rules are on <Link href="/methodology">how the Player works</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What leverage can a retail forex trader get in the EU, the UK and the US?",
      answer:
        "Under the ESMA measures agreed in 2018, 30:1 on major currency pairs and 20:1 on other pairs; national rules at least as strict replaced them from 2019. The UK's FCA limits leverage to between 30:1 and 2:1 depending on the asset. The US rule requires a 2% deposit on major pairs and 5% on others, which is 50:1 and 20:1.",
    },
    {
      question: "What is the difference between leverage and margin?",
      answer:
        "They are the same limit seen from two sides. Leverage is the position size divided by the deposit required for it. Margin is that deposit. At 30:1 the margin is 3.33% of the position's value; at 50:1 it is 2%.",
    },
    {
      question: "When is a position closed out?",
      answer:
        "Under the EU measures and the UK rule, when the funds in the account fall to 50% of the margin needed for the open positions. The close happens at the next available price, which in a fast market can be well beyond that level.",
    },
    {
      question: "Can I lose more than my deposit trading forex?",
      answer:
        "With a retail CFD account under the EU measures or the UK rule, no: negative balance protection limits the loss to the funds in the account. In the US the risk statement dealers must give says that you may lose more than you deposit.",
    },
  ],
  sources: [
    { label: "ESMA: agreed measures on CFDs for retail investors (leverage limits, close-out, negative balance protection)", url: sources.esma2018 },
    { label: "ESMA: final product intervention measures, applying to CFDs from 1 August 2018", url: sources.esmaStart },
    { label: "ESMA: end of the renewal of the CFD measures, 31 July 2019", url: sources.esmaEnd },
    { label: "FCA: PS19/18, restricting contract for difference products sold to retail clients", url: sources.fca },
    { label: "17 CFR 5.9: security deposits for retail forex transactions", url: sources.cfr59 },
    { label: "NFA Financial Requirements, Section 12: currencies subject to the 2% deposit", url: sources.nfa },
    { label: "17 CFR 5.5: risk disclosure statement for retail forex customers", url: sources.cfr55 },
    { label: "Swiss National Bank press release, 15 January 2015", url: sources.snb },
    { label: "European Central Bank: euro foreign exchange reference rates (the rates quoted)", url: dataset.sourceUrl },
  ],
  related: [
    { href: "/calculators/margin", label: "Margin calculator" },
    { href: "/scenarios/swiss-franc-2015", label: "Replay the day the Swiss franc floor broke" },
    { href: "/guides/how-many-forex-traders-lose-money", label: "How many retail forex traders lose money" },
    { href: "/guides/position-sizing-one-percent-rule", label: "The 1% rule worked out" },
  ],
};
