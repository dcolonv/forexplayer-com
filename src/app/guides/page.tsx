import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { CardLink, Container, PageIntro } from "@/components/ui";
import { guidePath, guides } from "@/content/guides";
import { topicBlurbs, topicLabels, type GuideTopic } from "@/content/guides/types";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/guides";
const title = "Forex guides: practice, risk and how the market works";
const description =
  "Plain guides to practising forex without money, sizing a position, pips, leverage and margin, risk-reward, drawdown, and what regulators' figures say about retail results.";

export const metadata = pageMetadata({ title, description, path });

const topics: GuideTopic[] = ["practice", "risk", "market"];

export default function GuidesPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path },
  ];
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs), itemListSchema(guides.map((g) => ({ name: g.title, path: guidePath(g) }))))} />
      <PageIntro
        crumbs={crumbs}
        title="Forex guides"
        lead="Each guide answers one question, shows the arithmetic, and links the page every fact was read from. None of them tells you what to buy or sell."
      />
      {topics.map((topic) => (
        <section key={topic} aria-labelledby={`topic-${topic}`} className="mt-10 first:mt-2">
          <h2 id={`topic-${topic}`} className="display text-[1.6rem] font-bold">
            {topicLabels[topic]}
          </h2>
          <p className="mt-1 max-w-2xl text-muted">{topicBlurbs[topic]}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guides
              .filter((g) => g.topic === topic)
              .map((g) => (
                <li key={g.slug}>
                  <CardLink href={guidePath(g)} title={g.title}>
                    {g.summary}
                  </CardLink>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <AdSlot name="page-end" />
    </Container>
  );
}
