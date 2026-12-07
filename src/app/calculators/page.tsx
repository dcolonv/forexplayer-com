import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { CardLink, Container, PageIntro } from "@/components/ui";
import { calculators } from "@/data/calculators";
import { fmtDate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/calculators";

export const metadata = pageMetadata({
  title: "Forex calculators: position size, pip value, margin, risk-reward",
  description:
    "Four free forex calculators that show their working: position size from risk, pip value, margin at any leverage, and the breakeven win rate for a risk-reward ratio.",
  path,
});

export default function CalculatorsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Calculators", path },
  ];
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs), itemListSchema(calculators.map((c) => ({ name: c.name, path: `/calculators/${c.slug}` }))))} />
      <PageIntro
        crumbs={crumbs}
        title="Forex calculators"
        lead="Four calculations that come before a trade, each on its own page with the formula, worked examples and the rate it used. They work in eight account currencies and need no account."
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {calculators.map((c) => (
          <li key={c.slug}>
            <CardLink href={`/calculators/${c.slug}`} title={c.name}>
              {c.summary}
            </CardLink>
          </li>
        ))}
      </ul>
      <section aria-labelledby="order" className="prose mt-12">
        <h2 id="order">Which one to use, and in what order</h2>
        <ol>
          <li>
            <Link href="/calculators/pip-value">Pip value</Link> tells you what a one-pip move is worth for a given size.
            Everything else is built on it.
          </li>
          <li>
            <Link href="/calculators/position-size">Position size</Link> turns a risk you choose, as a share of the
            account, and a stop distance into a number of units.
          </li>
          <li>
            <Link href="/calculators/margin">Margin</Link> checks that the account can hold that position at your
            leverage, and shows where it would be closed out.
          </li>
          <li>
            <Link href="/calculators/risk-reward">Risk-reward</Link> shows the share of trades that has to win for a
            given stop and target to break even.
          </li>
        </ol>
        <h2 id="rates">Where the rates come from</h2>
        <p>
          Conversions between currencies use the European Central Bank&apos;s euro foreign exchange reference rates of{" "}
          {fmtDate(dataset.lastDate)}, the latest day in this site&apos;s data. Reference rates are published for
          information and are not prices at which anyone could trade, so every calculator lets you type your own rate
          over the one it filled in. The same arithmetic runs inside the <Link href="/">Player</Link>, where you can see
          it applied to a trade day by day.
        </p>
      </section>
      <AdSlot name="page-end" />
    </Container>
  );
}
