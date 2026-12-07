import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { CardLink, Container, PageIntro } from "@/components/ui";
import { pairById } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { fmtMonth } from "@/lib/format";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/scenarios";

export const metadata = pageMetadata({
  title: "Forex scenarios: replay historic currency moves day by day",
  description:
    "Replay eight episodes from currency history, from the euro's low in 2000 to the yen in 2024, on daily ECB reference rates. Each has the dates, the sources and a paper account.",
  path,
});

export default function ScenariosPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Scenarios", path },
  ];
  const ordered = [...scenarios].sort((a, b) => a.start.localeCompare(b.start));
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs), itemListSchema(ordered.map((s) => ({ name: s.short, path: scenarioPath(s) }))))} />
      <PageIntro
        crumbs={crumbs}
        title="Forex scenarios to replay"
        lead="Eight episodes from currency history, each loaded in the Player a few weeks before the event. Trade through them on paper, then read what happened, with every fact linked to the central bank, regulator or newsroom that published it."
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {ordered.map((s) => (
          <li key={s.slug}>
            <CardLink href={scenarioPath(s)} title={s.short} meta={`${pairById(s.pairId)?.label} · from ${fmtMonth(s.start)}`}>
              {s.summary}
            </CardLink>
          </li>
        ))}
      </ul>

      <section aria-labelledby="how-chosen" className="prose mt-12">
        <h2 id="how-chosen">How the scenarios were chosen</h2>
        <p>
          Each one is a period in which a currency pair moved far enough, fast enough, to test a trading plan, and for
          which the cause is documented by an official source. The list covers a floor that was abandoned, two votes and
          budgets that surprised markets, two crises, and two long trends.
        </p>
        <p>
          The Player knows one rate a day, so it shows these episodes as a sequence of daily rates, not as the minute by
          minute event. Where that matters, the scenario page says so. The rules the Player applies are on{" "}
          <a href="/methodology">how the Player works</a>.
        </p>
        <h2 id="how-to-use">How to use one</h2>
        <ol>
          <li>Open a scenario and press play before reading the account below the Player.</li>
          <li>Decide your risk per trade first and keep it fixed for the session.</li>
          <li>When the session ends, read the report, then read what happened.</li>
          <li>Replay it. The second run, when you know the outcome, shows which of your decisions depended on luck.</li>
        </ol>
      </section>
      <AdSlot name="page-end" />
    </Container>
  );
}
