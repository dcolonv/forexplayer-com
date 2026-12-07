import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { activeAffiliates, adsOn, affiliatePrograms, sponsor } from "@/lib/monetization-status";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/disclosure";

export const metadata = pageMetadata({
  title: "Affiliate and advertising disclosure",
  description: `Which links on ${site.name} can earn a commission, which affiliate programs are active, whether ads are shown, and how none of it affects what is written.`,
  path,
});

export default function DisclosurePage() {
  return (
    <TrustPage
      path={path}
      name="Disclosure"
      title="Affiliate and advertising disclosure"
      updated="2026-12-07"
      lead={
        activeAffiliates.length > 0
          ? `Some links on ${site.name} are affiliate links: if you buy through them, the site may earn a commission, at no extra cost to you.`
          : `${site.name} is not a member of any affiliate program at present, and no link on the site earns it anything. This page lists the links that could, and will say so when that changes.`
      }
    >
      <h2 id="affiliate">Affiliate links</h2>
      <p>
        An affiliate link is a link to a product that pays the site a commission when a reader buys through it. Such
        links here are marked for search engines as sponsored, open in a new tab, and are preceded on the page by a short
        notice. The products the site links to in this way, and the status of each program:
      </p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Affiliate programs and their status</caption>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Company</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {affiliatePrograms.map((program) => (
              <tr key={program.program}>
                <th scope="row">{program.name}</th>
                <td>{program.merchant}</td>
                <td>{program.active ? "Active: links may earn a commission" : "Not a member: links earn nothing"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        These products appear on <Link href="/guides/forex-replay-tools-compared">replay tools compared</Link> and on{" "}
        <Link href="/methodology">how the Player works</Link>. They are described only from their vendors&rsquo; own
        pages. The site has not used or tested them, and a commission does not change what is said about a product or
        where it appears.
      </p>

      <h2 id="ads">Advertising</h2>
      <p>
        {adsOn
          ? "The site shows display advertising supplied by Google AdSense. Ads are labelled \"Advertisement\" and are placed below tools and at the end of pages, never above a tool. The advertiser does not see or influence the content."
          : "The site shows no advertising at present and loads no advertising scripts. If advertising is switched on, ads will be labelled and this page and the privacy policy will be updated first."}
      </p>

      <h2 id="sponsorship">Sponsorship</h2>
      <p>
        {sponsor
          ? `The Player is supported by ${sponsor.name}. The sponsor is named in a labelled line beneath the Player and has no say over the tool or the content.`
          : "There is no sponsor at present."}{" "}
        Sponsored guides, if any are published, are labelled as sponsored at the top. <Link href="/advertise">What is offered to sponsors</Link>.
      </p>

      <h2 id="brokers">Brokers and dealers</h2>
      <p>
        The site does not link to brokers or dealers, is not paid by any, and does not recommend any. It is a simulator,
        and <Link href="/guides/how-many-forex-traders-lose-money">most retail accounts that trade for real lose money</Link>.
      </p>

      <h2 id="questions">Questions</h2>
      <p>
        Write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
    </TrustPage>
  );
}
