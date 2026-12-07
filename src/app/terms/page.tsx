import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { Ext } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/terms";

export const metadata = pageMetadata({
  title: "Terms of use",
  description: `The terms for using ${site.name}: an educational simulator, not investment advice, with data and results provided as they are and without guarantee.`,
  path,
});

export default function TermsPage() {
  return (
    <TrustPage
      path={path}
      name="Terms"
      title="Terms of use"
      updated="2026-12-07"
      lead={`By using ${site.name} you accept these terms. They are short: the site is for education, it gives no advice, and it comes without guarantees.`}
    >
      <h2 id="education">For education only</h2>
      <p>
        {site.name} is a simulator and a set of explanatory pages. Nothing on it is investment, financial, legal or tax
        advice, or a recommendation to buy or sell any currency or financial product. The site knows nothing about your
        circumstances. Decisions you make with real money are your own, and if you need advice you should take it from a
        person authorised to give it where you live.
      </p>

      <h2 id="simulation">Simulated results</h2>
      <p>
        Results in the Player are hypothetical. They are produced by simplified rules, described on{" "}
        <Link href="/methodology">how the Player works</Link>, applied to one reference rate a day. They leave out real
        prices, spreads, financing costs and the conditions of real trading, and they do not indicate what would have
        happened, or what will happen, in a real account. Trading leveraged currency products carries a high risk of
        losing money, and <Link href="/guides/how-many-forex-traders-lose-money">most retail accounts lose</Link>.
      </p>

      <h2 id="data">Data and accuracy</h2>
      <p>
        Exchange rates are the European Central Bank&rsquo;s euro foreign exchange reference rates, and rates for pairs
        without the euro are calculated from them by {site.name}. The ECB publishes its reference rates for information
        purposes only and is not responsible for this site or for those calculations. Care is taken to get the data, the
        calculations and the text right, but all of it is provided as it is, without any guarantee that it is accurate,
        complete or up to date. Check anything that matters to you against{" "}
        <Ext href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html">
          the source
        </Ext>
        .
      </p>

      <h2 id="liability">Liability</h2>
      <p>
        To the extent the law allows, the publisher of {site.name} is not liable for any loss arising from use of the
        site or reliance on anything in it, including trading losses. The site may be changed, interrupted or withdrawn
        at any time.
      </p>

      <h2 id="content">Using the content</h2>
      <p>
        You may use the site for your own practice and learning, link to any page, and quote short passages with a link
        to the page they come from. The text, design and code of the site belong to its publisher. The ECB&rsquo;s data
        remains subject to the ECB&rsquo;s own terms of reuse.
      </p>

      <h2 id="agent-api">The agent API</h2>
      <p>
        The <Link href="/agents">agent API and MCP server</Link> are free to use for testing and research, including
        from commercial software. Run sessions at a reasonable pace: traffic that slows the site down for others may be
        limited or blocked without notice. The API is provided as it is, with no promise that it will stay available or
        unchanged, although changes that break clients will come under a new version of its address. Results from it are
        simulated in the same way as the Player&rsquo;s, and the paragraphs above apply to them in full.
      </p>

      <h2 id="links">Links and products</h2>
      <p>
        The site links to other websites and to a few products. It does not control them and is not responsible for
        them. Commercial relationships are listed on the <Link href="/disclosure">disclosure page</Link>.
      </p>

      <h2 id="changes">Changes</h2>
      <p>
        These terms may be updated; the date at the top shows when they last were. Questions go to{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
    </TrustPage>
  );
}
