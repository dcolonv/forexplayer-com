import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { Ext } from "@/components/ui";
import { guides } from "@/content/guides";
import { pairs } from "@/data/pairs";
import { scenarios } from "@/data/scenarios";
import { fmtDate, fmtNumber } from "@/lib/format";
import { activeAffiliates, adsOn, sponsor } from "@/lib/monetization-status";
import { dataset } from "@/lib/rates.server";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/about";

export const metadata = pageMetadata({
  title: `About ${site.name}`,
  absoluteTitle: true,
  description: `${site.name} is a free forex replay simulator built on the ECB's daily reference rates. What it is, who it is for, how it is made and how it pays its way.`,
  path,
});

export default function AboutPage() {
  return (
    <TrustPage
      path={path}
      name="About"
      title={`About ${site.name}`}
      updated="2026-12-07"
      lead={`${site.name} is a free tool for practising currency trading decisions on real historical exchange rates, without an account and without money.`}
    >
      <h2 id="what">What it is</h2>
      <p>
        The <Link href="/">Player</Link> replays {fmtNumber(dataset.days)} days of exchange rates, from{" "}
        {fmtDate(dataset.firstDate)} to {fmtDate(dataset.lastDate)}, one day at a time. You trade on paper as the days
        pass, with each position sized from the risk you choose, and a report at the end shows what your decisions did.
        Around it are {pairs.length} <Link href="/pairs">pair histories</Link>, {scenarios.length}{" "}
        <Link href="/scenarios">historic scenarios</Link>, four <Link href="/calculators">calculators</Link> and{" "}
        {guides.length} <Link href="/guides">guides</Link>.
      </p>

      <h2 id="who">Who it is for</h2>
      <p>
        People who are curious about currency trading and would like to find out how they decide under uncertainty
        before any money is involved, and people who already trade and want to rehearse position sizing on past
        episodes. It is not for anyone looking for signals, tips or a recommendation of what to buy. There are none
        here.
      </p>

      <h2 id="how">How it is made</h2>
      <p>
        The rates are the European Central Bank&rsquo;s{" "}
        <Ext href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html">
          euro foreign exchange reference rates
        </Ext>
        , which the ECB publishes for information and allows to be reused with attribution. Pairs that do not include the
        euro are calculated from two of them. Every rule the simulator applies is written out on{" "}
        <Link href="/methodology">how the Player works</Link>, with its limits: above all that it knows one price a day.
      </p>
      <p>
        The guides and scenario accounts are researched and written with AI assistance and checked against the sources
        they cite, which are linked on each page. Figures about exchange rates are calculated from the data when the
        site is built, not typed in. The <Link href="/editorial-policy">editorial policy</Link> says what is and is not
        published and how to report a mistake.
      </p>

      <h2 id="who-publishes">Who publishes it</h2>
      <p>
        {site.publisherName ? `${site.name} is published by ${site.publisherName}.` : `${site.name} is an independent publication.`}{" "}
        It is not a broker, a dealer or an investment adviser, it is not connected to any, and it holds nobody&rsquo;s
        money. Nothing on the site is investment advice. You can reach the editor at{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>

      <h2 id="money">How it pays its way</h2>
      <p>The site is free to use. Its ways of earning are set out here so that you can judge what you read.</p>
      <ul>
        <li>
          <strong>Advertising.</strong>{" "}
          {adsOn
            ? "The site shows display advertising, labelled as such and never above a tool."
            : "The site shows no advertising at present. Positions are reserved below the tools and at the end of pages, and if ads are switched on they will be labelled."}
        </li>
        <li>
          <strong>Affiliate links.</strong>{" "}
          {activeAffiliates.length > 0
            ? `Links to ${activeAffiliates.map((a) => a.name).join(", ")} are affiliate links: the site may earn a commission if you buy through them.`
            : "The site links to a few replay software products. It is not a member of any affiliate program at present and earns nothing from those links."}{" "}
          The <Link href="/disclosure">disclosure page</Link> lists the programs and their status.
        </li>
        <li>
          <strong>Sponsorship.</strong>{" "}
          {sponsor ? `The Player is supported by ${sponsor.name}, shown as a labelled line beneath it.` : "There is no sponsor at present."}{" "}
          <Link href="/advertise">What is offered to sponsors</Link>.
        </li>
        <li>
          <strong>Brokers.</strong> The site has no links to brokers or dealers and takes no payment from them.
        </li>
      </ul>
    </TrustPage>
  );
}
