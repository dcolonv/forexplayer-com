import Link from "next/link";
import { Ext } from "@/components/ui";
import type { Guide } from "./types";

const sources = {
  esma: "https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors",
  amf: "https://www.amf-france.org/sites/institutionnel/files/contenu_simple/rapport_etude_analyse/epargne_prestataire/Etude%20des%20resultats%20des%20investisseurs%20particuliers%20sur%20le%20trading%20de%20CFD%20et%20de%20Forex%20en%20France.pdf",
  cftc: "https://www.cftc.gov/PressRoom/PressReleases/8566-22",
  fca2016: "https://www.fca.org.uk/news/press-releases/fca-proposes-stricter-rules-contract-difference-products",
  fca2025: "https://www.fca.org.uk/publication/discussion/dp25-3.pdf",
  asic: "https://download.asic.gov.au/media/tq0he35c/rep828-published-20-january-2026.pdf",
  cfr55: "https://www.law.cornell.edu/cfr/text/17/5.5",
};

export const guide: Guide = {
  slug: "how-many-forex-traders-lose-money",
  title: "How many retail forex traders lose money",
  description:
    "Regulators in the EU, France, the UK, the US and Australia have counted: between two-thirds and nine-tenths of retail accounts lose. The figures and sources.",
  summary: "What six official counts found, from two-thirds of US accounts in a quarter to 89% of French clients over four years.",
  topic: "market",
  published: "2026-12-07",
  updated: "2026-12-07",
  lead: (
    <>
      Every regulator that has published a count found that most retail accounts trading leveraged currency products
      lose money. The share runs from about two-thirds of customers at US forex dealers in a quarter to more than 89% of
      French clients over four years. None of the counts below found a majority in profit.
    </>
  ),
  keyPoints: [
    <>The European regulator ESMA reported in 2018 that 74% to 89% of retail accounts lose money trading CFDs.</>,
    <>A French study of 14,799 active clients over four years found that more than 89% lost, with an average result of −€10,887 per client.</>,
    <>In the US, about one-third of customers at registered forex dealers made a profit in a quarter and two-thirds lost.</>,
    <>The UK regulator found 82% of clients losing in 2016 and approximately 80% in 2022. Australia&rsquo;s found 68% in 2023-24.</>,
    <>Providers in the EU and UK must print their own percentage in their risk warning, and US dealers must disclose theirs each quarter.</>,
  ],
  sections: [
    {
      id: "figures",
      title: "What do the regulators' figures say?",
      body: (
        <>
          <p>
            Six official counts, in the regulators&rsquo; own words. Most concern contracts for difference (CFDs), the
            product that the European and British leverage rules cover, currency pairs included. The US figure concerns
            registered forex dealers.
          </p>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Share of retail accounts that lost money, by regulator</caption>
              <thead>
                <tr>
                  <th scope="col">Regulator</th>
                  <th scope="col">What was counted</th>
                  <th scope="col" className="num">Share that lost</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">ESMA, European Union, 2018</th>
                  <td>Retail accounts trading CFDs, from national regulators&rsquo; analyses</td>
                  <td className="num">74% to 89%</td>
                </tr>
                <tr>
                  <th scope="row">AMF, France, 2014</th>
                  <td>14,799 active clients trading CFDs and forex over four years</td>
                  <td className="num">89.4%</td>
                </tr>
                <tr>
                  <th scope="row">FCA, United Kingdom, 2016</th>
                  <td>Clients trading CFDs</td>
                  <td className="num">82%</td>
                </tr>
                <tr>
                  <th scope="row">FCA, United Kingdom, 2022</th>
                  <td>Customers investing in CFDs</td>
                  <td className="num">about 80%</td>
                </tr>
                <tr>
                  <th scope="row">CFTC, United States, 2021-22</th>
                  <td>Customers at registered forex dealers, per quarter</td>
                  <td className="num">about two-thirds</td>
                </tr>
                <tr>
                  <th scope="row">ASIC, Australia, 2023-24</th>
                  <td>Retail clients, financial year 2023-24</td>
                  <td className="num">68%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ESMA, announcing its limits on CFDs, said that{" "}
            <Ext href={sources.esma}>
              &ldquo;74-89% of retail accounts typically lose money on their investments, with average losses per client
              ranging from €1,600 to €29,000&rdquo;
            </Ext>
            . The range comes from studies by national regulators. One of them is the{" "}
            <Ext href={sources.amf}>French AMF&rsquo;s study of October 2014</Ext>, which followed 14,799 active clients
            for four years and found &ldquo;un taux de clients perdants de plus de 89%&rdquo;, a share of losing clients
            above 89%.
          </p>
          <p>
            In the UK the Financial Conduct Authority found in 2016 that{" "}
            <Ext href={sources.fca2016}>&ldquo;82% of clients lost money on these products&rdquo;</Ext>, and wrote in
            December 2025 that{" "}
            <Ext href={sources.fca2025}>
              &ldquo;in 2022, we found that approximately 80% of customers lose money when investing in CFDs&rdquo;
            </Ext>
            . The US Commodity Futures Trading Commission, summarising dealers&rsquo; disclosures from the second quarter
            of 2021 to the first quarter of 2022, said that{" "}
            <Ext href={sources.cftc}>
              &ldquo;about one-third of customers at registered OTC forex dealers made a profit, while two-thirds lost
              money&rdquo;
            </Ext>
            . Australia&rsquo;s regulator reported for the 2023-24 financial year that{" "}
            <Ext href={sources.asic}>
              &ldquo;68% of retail clients lost money, with net losses of $458 million (including $73 million in
              fees)&rdquo;
            </Ext>
            .
          </p>
        </>
      ),
    },
    {
      id: "why-different",
      title: "Why do the figures differ?",
      body: (
        <>
          <p>They do not measure the same thing, in three ways.</p>
          <ul>
            <li>
              <strong>The period.</strong> The US figure is per quarter. The French study covers four years. An account
              can be ahead after three months and behind after four years, so a longer window is a harder test, and the
              longest window here has the highest share of losers.
            </li>
            <li>
              <strong>The product and the rules around it.</strong> The European and British figures are for CFDs; the
              US figure is for registered forex dealers, where the leverage limits differ.{" "}
              <Link href="/guides/leverage-and-margin">Leverage and margin</Link> sets out the limits in each place.
            </li>
            <li>
              <strong>Who is counted.</strong> Some figures count accounts, some count clients, and the French study
              counts only clients who were active.
            </li>
          </ul>
          <p>
            What the counts have in common matters more than the spread between them. Across five regulators and more
            than a decade, the losing share is never below about two-thirds.
          </p>
        </>
      ),
    },
    {
      id: "how-much",
      title: "How much do losing accounts lose?",
      body: (
        <>
          <p>
            Three of the sources give amounts. ESMA cites average losses per client &ldquo;ranging from €1,600 to
            €29,000&rdquo; across the national studies. The French study puts the average result at −€10,887 per client
            over its four years, winners and losers together. ASIC reports net losses of &ldquo;$458 million&rdquo; for
            retail clients in one financial year, of which &ldquo;$73 million&rdquo; was fees.
          </p>
          <p>
            The ASIC figure separates the two ways an account loses: the result of the trades, and the cost of making
            them. Costs are charged on every trade, winning or losing, which is why{" "}
            <Link href="/guides/risk-reward-and-win-rate">the breakeven win rate</Link> is always a little higher than
            the bare arithmetic suggests.
          </p>
        </>
      ),
    },
    {
      id: "one-provider",
      title: "Where can I find the figure for one provider?",
      body: (
        <>
          <p>
            In the EU and the UK it is in the risk warning. ESMA&rsquo;s 2018 measures introduced a standardised warning
            that includes the percentage of the provider&rsquo;s own retail accounts that lose money, which is why those
            firms state that percentage on their pages and in their advertisements.
          </p>
          <p>
            In the US, <Ext href={sources.cfr55}>17 CFR 5.5</Ext> requires a retail forex dealer to disclose,
            &ldquo;for each of the most recent four calendar quarters&rdquo;, &ldquo;the percentage of such accounts that
            were profitable during the quarter&rdquo;. The CFTC&rsquo;s two-thirds figure is a summary of those
            disclosures.
          </p>
        </>
      ),
    },
    {
      id: "what-they-do-not-say",
      title: "What do the figures not say?",
      body: (
        <>
          <p>
            They do not say why accounts lose, and they do not say that profit is impossible: in the US count about a
            third of customers were ahead in a given quarter. They also describe accounts, not methods. Nothing in them
            says a particular way of trading wins or loses.
          </p>
          <p>
            They are the base rate. Anyone opening an account does so knowing that, on the official counts, the usual
            outcome is a loss. That is the reason this site is a simulator and carries no links to brokers.
          </p>
        </>
      ),
    },
    {
      id: "practice",
      title: "What does this mean for practising?",
      body: (
        <>
          <p>
            Practising costs nothing and a simulator cannot lose your money, so it is the sensible place to find out how
            you decide under uncertainty. But a good run in a simulator is not evidence against the base rate. One
            session is a small sample, there are no real fills or costs, and nothing is at stake.{" "}
            <Link href="/guides/practise-forex-without-money">How to practise forex trading without risking money</Link>{" "}
            compares the ways of doing it, and the <Link href="/">Player</Link> is one of them.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      question: "What percentage of retail forex traders lose money?",
      answer:
        "Official counts range from about two-thirds to nearly nine-tenths. ESMA reported 74% to 89% of retail CFD accounts in the EU, the French AMF 89.4% of active clients over four years, the UK's FCA 82% in 2016 and about 80% in 2022, the US CFTC about two-thirds of customers per quarter, and Australia's ASIC 68% in 2023-24.",
    },
    {
      question: "Do most forex traders lose money in the United States too?",
      answer:
        "Yes. The CFTC said in August 2022 that about one-third of customers at registered forex dealers made a profit and two-thirds lost money, based on dealers' quarterly disclosures from the second quarter of 2021 to the first quarter of 2022.",
    },
    {
      question: "Where can I see how many of a broker's clients lose money?",
      answer:
        "In the EU and UK, in the provider's risk warning, which states the percentage of its retail accounts that lose money. In the US, forex dealers must disclose the percentage of accounts that were profitable in each of the last four calendar quarters.",
    },
  ],
  sources: [
    { label: "ESMA, 2018: 74-89% of retail accounts lose money on CFDs; standardised risk warning", url: sources.esma },
    { label: "AMF, October 2014: study of retail investors' results in CFD and forex trading in France (PDF, in French)", url: sources.amf },
    { label: "FCA, 2016: 82% of clients lost money on CFD products", url: sources.fca2016 },
    { label: "FCA, December 2025: discussion paper DP25/3 (PDF)", url: sources.fca2025 },
    { label: "CFTC, 2 August 2022: about one-third of customers at registered forex dealers made a profit", url: sources.cftc },
    { label: "ASIC Report 828, published 20 January 2026 (PDF)", url: sources.asic },
    { label: "17 CFR 5.5: disclosure of profitable and unprofitable accounts by retail forex dealers", url: sources.cfr55 },
  ],
  related: [
    { href: "/guides/leverage-and-margin", label: "Leverage and margin: the limits regulators set" },
    { href: "/guides/practise-forex-without-money", label: "How to practise forex trading without risking money" },
    { href: "/guides/who-trades-forex", label: "Who trades forex" },
    { href: "/guides/drawdown-and-recovery", label: "Drawdown and recovery" },
  ],
};
