import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { guides } from "@/content/guides";
import { pairs } from "@/data/pairs";
import { scenarios } from "@/data/scenarios";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/advertise";

export const metadata = pageMetadata({
  title: `Advertise on ${site.name}`,
  absoluteTitle: true,
  description: `Sponsorship on ${site.name}: a labelled line under the replay simulator, sponsored guides marked as such, and what is not accepted.`,
  path,
});

export default function AdvertisePage() {
  return (
    <TrustPage
      path={path}
      name="Advertise"
      title={`Advertise on ${site.name}`}
      updated="2026-12-07"
      lead="Sponsorship is offered in two labelled forms. Sponsors do not get a say over the tool, the guides or what is written about their product."
    >
      <h2 id="audience">Who reads the site</h2>
      <p>
        {site.name} is a free replay simulator with {pairs.length} pair histories, {scenarios.length} scenarios, four
        calculators and {guides.length} guides. Its readers are people learning how currency trading works and people
        practising position sizing and risk. The site launched in December 2026 and does not publish traffic figures
        yet. Figures from the site&rsquo;s analytics are available on request.
      </p>

      <h2 id="placements">What is offered</h2>
      <ul>
        <li>
          <strong>Supported by.</strong> One line directly beneath the Player on the home, pair and scenario pages:
          &ldquo;Supported by&rdquo;, your name as a link, and a sentence of your own. One sponsor at a time.
        </li>
        <li>
          <strong>A sponsored guide.</strong> A guide on a subject you propose that is useful to readers of this site,
          written to the <Link href="/editorial-policy">editorial policy</Link>, labelled as sponsored at the top, with
          your link marked as sponsored.
        </li>
      </ul>
      <p>All sponsor links carry the sponsored attribute that search engines ask for.</p>

      <h2 id="fit">What fits, and what is not accepted</h2>
      <p>
        A good fit: charting and replay software, trading journals, data providers, books and courses that teach method
        and risk without promising results.
      </p>
      <p>
        Not accepted: signal services, managed accounts, copy trading, anything that promises or implies a return, and
        at present brokers and dealers. The site says on every page that most retail accounts lose money, and it will
        not carry a message that contradicts that.
      </p>

      <h2 id="contact">Get in touch</h2>
      <p>
        Write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> with what you would like to promote and
        the page it would link to.
      </p>
    </TrustPage>
  );
}
