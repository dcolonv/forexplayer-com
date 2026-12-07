import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { PlayerSection } from "@/components/player/PlayerSection";
import { Container, Faq, PageIntro, type FaqItem } from "@/components/ui";
import { currencyNames, groupLabels, pairBySlug, pairLongName, pairs, type Pair } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { DEFAULT_LENGTH } from "@/lib/engine";
import { fmtDate, fmtNumber, fmtPct, fmtRate } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { breadcrumbSchema, faqSchema, graph, webApplicationSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { dateAt } from "@/lib/series";
import { largestDailyMoves, rangeStats, yearlyTable } from "@/lib/stats";

const START = "2015-01-02";
const ECB_RATES = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";

// The whole page depends on the slug, so there is no shared shell to show before it.
// Every known slug is prerendered, and this tells Next.js that waiting for the page is intended.
export const instant = false;

export function generateStaticParams() {
  return pairs.map((pair) => ({ pair: pair.slug }));
}

function describe(pair: Pair): string {
  return `${pair.label} daily rates since ${dateAt(getSeries(pair.id), 0).slice(0, 4)}: the highest and lowest rate, the ten largest one-day moves and a year-by-year table, with a free replay simulator.`;
}

export async function generateMetadata({ params }: PageProps<"/pairs/[pair]">): Promise<Metadata> {
  const { pair: slug } = await params;
  const pair = pairBySlug(slug);
  if (!pair) return {};
  return pageMetadata({
    title: `${pair.label} history: daily rates, highs, lows and replay`,
    description: describe(pair),
    path: `/pairs/${pair.slug}`,
  });
}

/** How a pair without the euro is derived from two euro reference rates. */
function formula(pair: Pair): string {
  if (pair.base === "EUR") return `EUR/${pair.quote} is the reference rate itself`;
  if (pair.quote === "EUR") return `${pair.label} = 1 ÷ EUR/${pair.base}`;
  return `${pair.label} = EUR/${pair.quote} ÷ EUR/${pair.base}`;
}

export default async function PairPage({ params }: PageProps<"/pairs/[pair]">) {
  const { pair: slug } = await params;
  const pair = pairBySlug(slug);
  if (!pair) notFound();

  const path = `/pairs/${pair.slug}`;
  const series = getSeries(pair.id);
  const all = rangeStats(series);
  const moves = largestDailyMoves(series, 10);
  const years = yearlyTable(series, pair.pip).reverse();
  const rate = (value: number) => fmtRate(value, pair.decimals);
  const base = currencyNames[pair.base];
  const quote = currencyNames[pair.quote];
  const related = scenarios.filter((s) => s.pairId === pair.id);
  const sameGroup = pairs.filter((p) => p.group === pair.group && p.id !== pair.id);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pairs", path: "/pairs" },
    { name: pair.label, path },
  ];

  const faq: FaqItem[] = [
    {
      question: `What is the highest ${pair.label} has been since ${all.first.date.slice(0, 4)}?`,
      answer: `In this dataset of daily rates, the highest ${pair.label} rate was ${rate(all.high.rate)} on ${fmtDate(all.high.date)} and the lowest was ${rate(all.low.rate)} on ${fmtDate(all.low.date)}. The data runs from ${fmtDate(all.first.date)} to ${fmtDate(all.last.date)} and has one rate per day, so prices reached during a day are not included.`,
    },
    {
      question: `What was the biggest one-day move in ${pair.label}?`,
      answer: `The largest change from one published daily rate to the next was ${fmtPct(moves[0].pct)} on ${fmtDate(moves[0].date)}, from ${rate(moves[0].from)} to ${rate(moves[0].to)}.`,
    },
    {
      question: `Where do these ${pair.label} rates come from?`,
      answer:
        pair.source === "ecb"
          ? `They are the European Central Bank's euro foreign exchange reference rates, published once each working day. The ECB publishes them for information only; they are not prices at which anyone could trade.`
          : `They are calculated by Forex Player from two European Central Bank euro reference rates for the same day (${formula(pair)}). The ECB publishes its reference rates for information only; they are not prices at which anyone could trade.`,
    },
  ];

  return (
    <Container>
      <JsonLd
        data={graph(
          breadcrumbSchema(crumbs),
          webApplicationSchema({ name: `${pair.label} replay simulator`, description: describe(pair), path }),
          faqSchema(faq),
        )}
      />
      <PageIntro
        crumbs={crumbs}
        eyebrow={`${groupLabels[pair.group]} · ${pairLongName(pair)}`}
        title={`${pair.label} history and replay`}
        lead={
          <>
            One {base} bought {rate(all.last.rate)} {pair.quote} on {fmtDate(all.last.date)}. Since {fmtDate(all.first.date)}{" "}
            the daily rate has been as high as {rate(all.high.rate)} ({fmtDate(all.high.date)}) and as low as{" "}
            {rate(all.low.rate)} ({fmtDate(all.low.date)}). Replay any stretch of it below.
          </>
        }
      />

      <PlayerSection pairId={pair.id} start={START} length={DEFAULT_LENGTH} />

      <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,46rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="prose">
            <h2 id="largest-moves">The largest one-day moves in {pair.label}</h2>
            <p>
              The ten largest changes from one published rate to the next, out of {fmtNumber(series.rates.length - 1)}{" "}
              daily changes. A move over a weekend or a holiday counts as one day.
            </p>
            <div className="table-wrap">
              <table>
                <caption className="sr-only">The ten largest daily moves in {pair.label}</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col" className="num">
                      From
                    </th>
                    <th scope="col" className="num">
                      To
                    </th>
                    <th scope="col" className="num">
                      Change
                    </th>
                    <th scope="col">
                      <span className="sr-only">Replay</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {moves.map((move) => (
                    <tr key={move.date}>
                      <th scope="row" className="whitespace-nowrap">
                        <time dateTime={move.date}>{fmtDate(move.date)}</time>
                      </th>
                      <td className="num">{rate(move.from)}</td>
                      <td className="num">{rate(move.to)}</td>
                      <td className={`num ${move.pct > 0 ? "text-up-ink" : "text-down-ink"}`}>{fmtPct(move.pct)}</td>
                      <td>
                        {move.index > 220 ? (
                          <Link href={`${path}?from=${dateAt(series, move.index - 20)}&days=60`} aria-label={`Replay ${pair.label} around ${fmtDate(move.date)}`}>
                            Replay
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="by-year">{pair.label} year by year</h2>
            <p>
              The last rate of each year, the change over the year, the highest and lowest daily rate, and the average
              size of a day&rsquo;s change in pips. One pip of {pair.label} is {pair.pip} {pair.quote}.
            </p>
            <div className="table-wrap">
              <table>
                <caption className="sr-only">{pair.label} by calendar year</caption>
                <thead>
                  <tr>
                    <th scope="col">Year</th>
                    <th scope="col" className="num">
                      Last rate
                    </th>
                    <th scope="col" className="num">
                      Change
                    </th>
                    <th scope="col" className="num">
                      High
                    </th>
                    <th scope="col" className="num">
                      Low
                    </th>
                    <th scope="col" className="num">
                      Average day, pips
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((row) => (
                    <tr key={row.year}>
                      <th scope="row">
                        {row.year}
                        {row.complete ? "" : " (to date)"}
                      </th>
                      <td className="num">{rate(row.close)}</td>
                      <td className={`num ${row.changePct > 0 ? "text-up-ink" : row.changePct < 0 ? "text-down-ink" : ""}`}>{fmtPct(row.changePct, 1)}</td>
                      <td className="num">{rate(row.high)}</td>
                      <td className="num">{rate(row.low)}</td>
                      <td className="num">{fmtNumber(row.avgDailyPips, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="about-the-data">About these rates</h2>
            {pair.source === "ecb" ? (
              <p>
                These are the <a href={ECB_RATES}>European Central Bank&rsquo;s euro foreign exchange reference rates</a>{" "}
                for the {quote}, one per working day from {fmtDate(all.first.date)} to {fmtDate(all.last.date)}.
              </p>
            ) : (
              <p>
                The ECB publishes reference rates against the euro only, so Forex Player calculates {pair.label} from two{" "}
                <a href={ECB_RATES}>euro reference rates</a> for the same day: <code>{formula(pair)}</code>. The result
                is rounded to {pair.quote === "JPY" ? "four" : "six"} decimals and covers {fmtDate(all.first.date)} to{" "}
                {fmtDate(all.last.date)}.
              </p>
            )}
            <p>
              The ECB says its reference rates are &ldquo;published for information purposes only&rdquo; and that using
              them for transactions &ldquo;is strongly discouraged&rdquo;. They are a fair record of where a currency
              stood each afternoon and nothing more: no bid and ask, no high and low within the day. In the Player a
              spread of {pair.spread} {pair.spread === 1 ? "pip" : "pips"} is assumed for {pair.label}, which you can
              change. <Link href="/methodology">How the Player works</Link> has the rest.
            </p>
          </div>

          <section aria-labelledby="questions" className="mt-12">
            <h2 id="questions" className="display text-[1.6rem] font-bold">
              Common questions
            </h2>
            <div className="mt-4">
              <Faq items={faq} />
            </div>
          </section>
        </div>

        <aside className="min-w-0">
          <div className="space-y-6 lg:sticky lg:top-24">
            <section aria-labelledby="pair-facts" className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
              <h2 id="pair-facts" className="wide text-[0.72rem] font-bold text-muted">
                {pair.label} at a glance
              </h2>
              <dl className="mt-3 divide-y divide-rule text-[0.95rem]">
                {[
                  ["Latest rate", `${rate(all.last.rate)} · ${fmtDate(all.last.date)}`],
                  ["Since the first rate", fmtPct(all.changePct, 1)],
                  ["First rate", `${rate(all.first.rate)} · ${fmtDate(all.first.date)}`],
                  ["Highest", `${rate(all.high.rate)} · ${fmtDate(all.high.date)}`],
                  ["Lowest", `${rate(all.low.rate)} · ${fmtDate(all.low.date)}`],
                  ["Days of data", fmtNumber(series.rates.length)],
                  ["Pip size", `${pair.pip} ${pair.quote}`],
                  ["Source", pair.source === "ecb" ? "ECB reference rate" : "Calculated from two ECB rates"],
                ].map(([name, value]) => (
                  <div key={name} className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-muted">{name}</dt>
                    <dd className="text-right font-mono text-[0.88rem] tnum">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="pair-links" className="rounded-xl border border-rule bg-paper-deep p-5">
              <h2 id="pair-links" className="wide text-[0.72rem] font-bold text-muted">
                Keep going
              </h2>
              <ul className="mt-3 space-y-2.5 text-[0.97rem]">
                {related.map((s) => (
                  <li key={s.slug}>
                    <Link href={scenarioPath(s)} className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                      Scenario: {s.short}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/calculators/pip-value" className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                    What one pip of {pair.label} is worth
                  </Link>
                </li>
                <li>
                  <Link href="/calculators/position-size" className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                    Position size calculator
                  </Link>
                </li>
                <li>
                  <Link href="/guides/pips-and-pip-value" className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                    What a pip is and what it is worth
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </aside>
      </div>

      <section aria-labelledby="other-pairs" className="mt-14 border-t border-rule pt-8">
        <h2 id="other-pairs" className="display text-[1.4rem] font-bold">
          Other {groupLabels[pair.group].toLowerCase()}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {sameGroup.map((p) => (
            <li key={p.id}>
              <Link href={`/pairs/${p.slug}`} className="inline-block rounded-full border border-rule bg-[#fbf9f4] px-3.5 py-1.5 font-mono text-[0.9rem] hover:border-ink">
                {p.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/pairs" className="inline-block px-2 py-1.5 text-[0.95rem] underline">
              All {pairs.length} pairs
            </Link>
          </li>
        </ul>
      </section>
      <p className="sr-only">Data to {fmtDate(dataset.lastDate)}.</p>
      <AdSlot name="page-end" />
    </Container>
  );
}
