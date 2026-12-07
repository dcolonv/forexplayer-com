import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/contact";

export const metadata = pageMetadata({
  title: `Contact ${site.name}`,
  absoluteTitle: true,
  description: `How to reach ${site.name}: corrections, questions about the data or the Player's rules, and sponsorship enquiries.`,
  path,
});

export default function ContactPage() {
  return (
    <TrustPage
      path={path}
      name="Contact"
      title={`Contact ${site.name}`}
      updated="2026-12-07"
      lead="One address for everything: corrections, questions about the data or the rules, and sponsorship."
    >
      <p className="text-[1.25rem]">
        <a href={`mailto:${site.contactEmail}`} className="font-mono">
          {site.contactEmail}
        </a>
      </p>
      <h2 id="what-to-send">What helps</h2>
      <ul>
        <li>
          <strong>A mistake on a page.</strong> Send the address of the page and the sentence or number that is wrong,
          and the source if you have one. The <Link href="/editorial-policy">editorial policy</Link> says how
          corrections are handled.
        </li>
        <li>
          <strong>A result in the Player that looks wrong.</strong> Use the &quot;Copy link&quot; button in the session
          report and paste the link, with the trade you think is wrong. The rules are on{" "}
          <Link href="/methodology">how the Player works</Link>.
        </li>
        <li>
          <strong>Sponsorship or advertising.</strong> See <Link href="/advertise">what is offered</Link> first.
        </li>
      </ul>
      <h2 id="what-not">What the site cannot help with</h2>
      <p>
        {site.name} is not a broker and holds no accounts or money, so it cannot help with a trading account, a
        withdrawal or a dispute with a provider. It does not give advice on what to trade.
      </p>
    </TrustPage>
  );
}
