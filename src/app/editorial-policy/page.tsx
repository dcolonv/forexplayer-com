import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/editorial-policy";

export const metadata = pageMetadata({
  title: "Editorial policy: sources, standards and corrections",
  description: `How ${site.name} chooses sources, what it never publishes, how its guides are written and checked, and how to report an error.`,
  path,
});

export default function EditorialPolicyPage() {
  return (
    <TrustPage
      path={path}
      name="Editorial policy"
      title="Editorial policy"
      updated="2026-12-07"
      lead="What this site will and will not publish, where its facts come from, how its pages are written, and what happens when one is wrong."
    >
      <h2 id="sources">Where facts come from</h2>
      <ul>
        <li>
          <strong>Exchange rates</strong> come from the European Central Bank&rsquo;s reference rates. Every rate,
          percentage change, high, low and trade result on the site is calculated from that data when the site is built.
          None is typed by hand.
        </li>
        <li>
          <strong>Events</strong> are taken from the central bank, regulator, government department or international
          body that announced them, and quoted in their words with a link. A news organisation is used only for
          something officials did not publish, such as a price reached during a trading day.
        </li>
        <li>
          <strong>Rules and statistics</strong> about leverage, margin and retail results come from the regulators that
          set or measured them, linked to the page where the figure appears.
        </li>
        <li>
          <strong>Products</strong> are described only from the vendor&rsquo;s own pages, with the date they were read.
          Prices are not repeated here because they change; the vendor&rsquo;s pricing page is linked instead.
        </li>
        <li>
          <strong>Conventions</strong> such as pip and lot sizes are presented as market conventions, not as sourced
          facts.
        </li>
      </ul>
      <p>If a fact could not be confirmed at its source, it was left out.</p>

      <h2 id="never">What is never published</h2>
      <ul>
        <li>Advice to buy or sell anything, signals, price forecasts or targets.</li>
        <li>Promises of profit, or examples of profit presented as something to expect.</li>
        <li>Claims of having used, tested or reviewed a product. No product here has been tested.</li>
        <li>Recommendations of brokers or dealers.</li>
        <li>Invented people, quotations, testimonials, ratings or user numbers.</li>
      </ul>
      <p>
        Every page that touches on trading with real money says that most retail accounts lose, and links to{" "}
        <Link href="/guides/how-many-forex-traders-lose-money">the regulators&rsquo; figures</Link>.
      </p>

      <h2 id="how-written">How pages are written</h2>
      <p>
        Guides and scenario accounts are researched and written with AI assistance and checked against the sources they
        cite. The sources are listed at the foot of each page so that you can check them too. Worked examples are run
        through the same code as the <Link href="/">Player</Link> and the <Link href="/calculators">calculators</Link>,
        and that code is tested against the examples in the site&rsquo;s specification.
      </p>
      <p>
        Each page shows the date it was last updated. The site&rsquo;s editor answers for what is published and can be
        reached at <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>

      <h2 id="commercial">Commercial independence</h2>
      <p>
        Products are mentioned because they are relevant to the page, and only if the product and the page linked were
        confirmed to exist. Whether a link earns a commission has no bearing on what is said about a product or on the
        order in which products appear. Sponsored content, if there is any, is labelled as sponsored at the top. The{" "}
        <Link href="/disclosure">disclosure page</Link> lists every commercial relationship and its status.
      </p>

      <h2 id="corrections">Corrections</h2>
      <p>
        If you find an error, write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> with the page and
        the sentence. A confirmed error is corrected on the page and the page&rsquo;s updated date is changed. A
        correction that alters a figure or a conclusion is noted on the page.
      </p>
    </TrustPage>
  );
}
