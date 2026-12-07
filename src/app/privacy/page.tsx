import Link from "next/link";
import { TrustPage } from "@/components/TrustPage";
import { Ext } from "@/components/ui";
import { activeAffiliates, adsOn, newsletterOn } from "@/lib/monetization-status";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const path = "/privacy";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description: `What ${site.name} collects and what it does not: no accounts, no cookies of its own, visit counts without cookies, and sessions kept in your browser.`,
  path,
});

export default function PrivacyPage() {
  return (
    <TrustPage
      path={path}
      name="Privacy"
      title="Privacy policy"
      updated="2026-12-07"
      lead={`${site.name} has no accounts and asks for no personal details. This page says what is recorded when you visit and what stays on your own device.`}
    >
      <h2 id="not-collected">What the site does not collect</h2>
      <p>
        There is no sign-up, no login and no form that asks who you are. The trades you make in the Player and the
        numbers you type into the calculators are processed in your browser and are not sent to the site.
      </p>

      <h2 id="device">What is kept on your device</h2>
      <p>
        The Player saves a short record of your last ten finished sessions (pair, dates, number of trades and result) in
        your browser&rsquo;s local storage, under the name <code>forexplayer:sessions:v1</code>, so that it can list them
        under the Player. The record never leaves your browser. The &ldquo;Clear&rdquo; button above the list deletes it,
        as does clearing the site&rsquo;s data in your browser settings. The site sets no cookies of its own.
      </p>

      <h2 id="analytics">Visit statistics</h2>
      <p>
        The site uses <Ext href="https://vercel.com/docs/analytics/privacy-policy">Vercel Web Analytics</Ext> to count
        page views. It does not use cookies, and the reports show totals such as pages viewed, referring sites, countries
        and device types, not individual visitors.
      </p>

      <h2 id="hosting">Hosting</h2>
      <p>
        The site is hosted by Vercel. As with any website, the servers that deliver the pages process technical data
        about each request, including the IP address, in order to deliver the page and keep the service secure.{" "}
        <Ext href="https://vercel.com/legal/privacy-policy">Vercel&rsquo;s privacy policy</Ext> describes this.
      </p>

      <h2 id="agent-api">The agent API</h2>
      <p>
        Programs that use the <Link href="/agents">agent API or the MCP server</Link> send the site their trading
        decisions, such as &ldquo;buy&rdquo; or &ldquo;hold&rdquo;, and receive a session token. The token holds the
        session&rsquo;s settings and the actions taken so far, encrypted. The server reads it to work out the next
        response and keeps no copy. A run link contains the same token, so anyone who has a run link can open that run.
        No field in these requests asks for anything personal.
      </p>

      <h2 id="ads">Advertising</h2>
      <p>
        {adsOn
          ? "The site shows advertising from Google AdSense. Google and its partners may use cookies and similar technologies to show and measure ads, including ads based on your earlier visits to this and other sites. You can manage this in Google's ad settings."
          : "The site shows no advertising and loads no advertising scripts. If that changes, this page will be updated before it does."}
      </p>

      <h2 id="links">Links to other sites</h2>
      <p>
        Pages link to sources and to a few products.{" "}
        {activeAffiliates.length > 0
          ? "Some product links are affiliate links, which let the seller know that you arrived from this site."
          : "None of them is an affiliate link at present."}{" "}
        Once you follow a link, the other site&rsquo;s own privacy policy applies. See the{" "}
        <Link href="/disclosure">disclosure page</Link>.
      </p>

      {newsletterOn ? (
        <>
          <h2 id="newsletter">Newsletter</h2>
          <p>
            If you subscribe to the newsletter, your email address is sent to the email service that delivers it and is
            used only to send it. Every message has an unsubscribe link.
          </p>
        </>
      ) : null}

      <h2 id="email">If you write to the site</h2>
      <p>
        If you send an email to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>, your address and message
        are used to reply to you and are not passed on.
      </p>

      <h2 id="changes">Changes and questions</h2>
      <p>
        If what the site collects changes, this page changes first and its date is updated. For any question about your
        data, including a request to see or delete anything held about you, write to{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
    </TrustPage>
  );
}
