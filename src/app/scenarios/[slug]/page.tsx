import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PlayerSection } from "@/components/player/PlayerSection";
import { Container, PageIntro, Sources } from "@/components/ui";
import { pairById } from "@/data/pairs";
import { scenarioBySlug, scenarioPath, scenarios } from "@/data/scenarios";
import { indexOf, sessionRange } from "@/lib/figures.server";
import { fmtDate, fmtPct, fmtRate } from "@/lib/format";
import { getSeries } from "@/lib/rates.server";
import { articleSchema, breadcrumbSchema, graph, webApplicationSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { dailyMove } from "@/lib/stats";

// The whole page depends on the slug, so there is no shared shell to show before it.
// Every known slug is prerendered, and this tells Next.js that waiting for the page is intended.
export const instant = false;

export function generateStaticParams() {
  return scenarios.map((scenario) => ({ slug: scenario.slug }));
}

export async function generateMetadata({ params }: PageProps<"/scenarios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const scenario = scenarioBySlug(slug);
  if (!scenario) return {};
  return pageMetadata({
    title: scenario.metaTitle ?? scenario.title,
    description: scenario.description,
    path: scenarioPath(scenario),
    article: { published: scenario.published, modified: scenario.updated },
  });
}

export default async function ScenarioPage({ params }: PageProps<"/scenarios/[slug]">) {
  const { slug } = await params;
  const scenario = scenarioBySlug(slug);
  if (!scenario) notFound();
  const pair = pairById(scenario.pairId);
  if (!pair) notFound();

  const path = scenarioPath(scenario);
  const series = getSeries(pair.id);
  const session = sessionRange(pair.id, scenario.start, scenario.length);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Scenarios", path: "/scenarios" },
    { name: scenario.short, path },
  ];
  const rows = [...scenario.keyDates]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((row, i, all) => i === 0 || all[i - 1].date !== row.date)
    .map((row) => {
      const index = indexOf(pair.id, row.date);
      return { ...row, rate: series.rates[index], move: index > 0 ? dailyMove(series, index).pct : null };
    });
  const others = scenarios.filter((s) => s.slug !== scenario.slug);

  return (
    <Container>
      <JsonLd
        data={graph(
          breadcrumbSchema(crumbs),
          webApplicationSchema({ name: `${scenario.short}: ${pair.label} replay`, description: scenario.description, path }),
          articleSchema({ title: scenario.title, description: scenario.description, path, published: scenario.published, modified: scenario.updated }),
        )}
      />
      <article>
        <PageIntro crumbs={crumbs} eyebrow={`Scenario · ${pair.label}`} title={scenario.title} lead={scenario.lead} updated={scenario.updated} />

        <p className="mb-3 text-[0.95rem] text-muted">
          The Player below starts on {fmtDate(session.first.date)}, before the event, and runs for {scenario.length} trading
          days. Press play, or step one day at a time.
        </p>
        <PlayerSection pairId={pair.id} start={scenario.start} length={scenario.length} />

        <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]">
          <div className="min-w-0">
            <div className="prose">
              <h2 id="days">The days that mattered</h2>
              <p>
                {pair.source === "ecb"
                  ? `Each rate is the European Central Bank's reference rate for ${pair.label} on that day.`
                  : `Each rate is ${pair.label} calculated from two European Central Bank reference rates for that day.`}{" "}
                The change is from the previous published rate.
              </p>
              <div className="table-wrap">
                <table>
                  <caption className="sr-only">
                    {pair.label} on the key dates of this scenario
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col" className="num">
                        {pair.label}
                      </th>
                      <th scope="col" className="num">
                        Change on the day
                      </th>
                      <th scope="col" className="min-w-[17rem]">What happened</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.date}>
                        <th scope="row" className="whitespace-nowrap">
                          <time dateTime={row.date}>{fmtDate(row.date)}</time>
                        </th>
                        <td className="num">{fmtRate(row.rate, pair.decimals)}</td>
                        <td className={`num ${row.move === null ? "" : row.move > 0 ? "text-up-ink" : row.move < 0 ? "text-down-ink" : ""}`}>
                          {row.move === null ? "—" : fmtPct(row.move)}
                        </td>
                        <td>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 id="what-happened">What happened</h2>
              {scenario.account}

              <h2 id="what-it-shows">What replaying it shows</h2>
              {scenario.shows}
              <p>
                A replay is practice at making decisions, not evidence that a method earns money. Most retail accounts that
                trade leveraged currency products lose, and{" "}
                <Link href="/guides/how-many-forex-traders-lose-money">the regulators&rsquo; figures are here</Link>.
              </p>
            </div>
            <Sources items={scenario.sources} />
          </div>

          <aside className="min-w-0">
            <div className="space-y-6 lg:sticky lg:top-24">
              <section aria-labelledby="session-facts" className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
                <h2 id="session-facts" className="wide text-[0.72rem] font-bold text-muted">
                  The session in numbers
                </h2>
                <dl className="mt-3 divide-y divide-rule text-[0.95rem]">
                  {[
                    ["Pair", pair.label],
                    ["First day", `${fmtDate(session.first.date)} · ${fmtRate(session.first.rate, pair.decimals)}`],
                    ["Last day", `${fmtDate(session.last.date)} · ${fmtRate(session.last.rate, pair.decimals)}`],
                    ["Change over the session", fmtPct(session.changePct)],
                    ["Highest", `${fmtRate(session.high.rate, pair.decimals)} on ${fmtDate(session.high.date)}`],
                    ["Lowest", `${fmtRate(session.low.rate, pair.decimals)} on ${fmtDate(session.low.date)}`],
                  ].map(([name, value]) => (
                    <div key={name} className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="text-muted">{name}</dt>
                      <dd className="text-right font-mono text-[0.9rem] tnum">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section aria-labelledby="keep-going" className="rounded-xl border border-rule bg-paper-deep p-5">
                <h2 id="keep-going" className="wide text-[0.72rem] font-bold text-muted">
                  Keep going
                </h2>
                <ul className="mt-3 space-y-2.5 text-[0.97rem]">
                  {scenario.related.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </aside>
        </div>

        <section aria-labelledby="more-scenarios" className="mt-14 border-t border-rule pt-8">
          <h2 id="more-scenarios" className="display text-[1.4rem] font-bold">
            More scenarios to replay
          </h2>
          <ul className="mt-4 grid gap-x-10 gap-y-2 sm:grid-cols-2">
            {others.map((s) => (
              <li key={s.slug}>
                <Link href={scenarioPath(s)} className="underline decoration-rule underline-offset-4 hover:decoration-ink">
                  {s.short}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </Container>
  );
}
