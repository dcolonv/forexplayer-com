import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { Container, PageIntro } from "@/components/ui";
import { groupLabels, pairLongName, pairs, type PairGroup } from "@/data/pairs";
import { fmtDate, fmtNumber, fmtPct, fmtRate } from "@/lib/format";
import { dataset, getSeries } from "@/lib/rates.server";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { rangeStats } from "@/lib/stats";

const path = "/pairs";

export const metadata = pageMetadata({
  title: `Currency pairs: history and replay for ${pairs.length} forex pairs`,
  description:
    `${pairs.length} currency pairs with daily rates since 1999: the latest rate, the highest and lowest, and a replay simulator for each. Majors, crosses and two exotics.`,
  path,
});

const groups: { group: PairGroup; blurb: string }[] = [
  { group: "major", blurb: "The US dollar against the euro, yen, pound, Swiss franc and the Australian, Canadian and New Zealand dollars." },
  { group: "cross", blurb: "Pairs that do not include the US dollar." },
  { group: "exotic", blurb: "The US dollar against the South African rand and the Mexican peso. Daily changes are far larger in pips, and so is the assumed spread." },
];

export default function PairsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pairs", path },
  ];
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs), itemListSchema(pairs.map((p) => ({ name: p.label, path: `/pairs/${p.slug}` }))))} />
      <PageIntro
        crumbs={crumbs}
        title="Currency pairs: history and replay"
        lead={
          <>
            {pairs.length} pairs, each with one rate per working day from the European Central Bank&rsquo;s reference rates. The
            data runs to {fmtDate(dataset.lastDate)}. Open a pair to replay it and to see its largest moves and its
            record year by year.
          </>
        }
      />
      {groups.map(({ group, blurb }) => (
        <section key={group} aria-labelledby={`group-${group}`} className="mt-10 first:mt-2">
          <h2 id={`group-${group}`} className="display text-[1.6rem] font-bold">
            {groupLabels[group]}
          </h2>
          <p className="mt-1 max-w-2xl text-muted">{blurb}</p>
          <div className="table-wrap mt-4">
            <table>
              <caption className="sr-only">{groupLabels[group]}: latest rate and range</caption>
              <thead>
                <tr>
                  <th scope="col">Pair</th>
                  <th scope="col" className="num">
                    Latest
                  </th>
                  <th scope="col" className="num">
                    Lowest
                  </th>
                  <th scope="col" className="num">
                    Highest
                  </th>
                  <th scope="col" className="num">
                    Since first rate
                  </th>
                  <th scope="col" className="num">
                    Days
                  </th>
                </tr>
              </thead>
              <tbody>
                {pairs
                  .filter((p) => p.group === group)
                  .map((p) => {
                    const series = getSeries(p.id);
                    const all = rangeStats(series);
                    return (
                      <tr key={p.id}>
                        <th scope="row">
                          <Link href={`/pairs/${p.slug}`} className="font-mono font-semibold underline decoration-rule underline-offset-4 hover:decoration-ink">
                            {p.label}
                          </Link>
                          <span className="block text-[0.82rem] font-normal text-muted">{pairLongName(p)}</span>
                        </th>
                        <td className="num">{fmtRate(all.last.rate, p.decimals)}</td>
                        <td className="num">
                          {fmtRate(all.low.rate, p.decimals)}
                          <span className="block text-[0.78rem] text-muted">{all.low.date.slice(0, 4)}</span>
                        </td>
                        <td className="num">
                          {fmtRate(all.high.rate, p.decimals)}
                          <span className="block text-[0.78rem] text-muted">{all.high.date.slice(0, 4)}</span>
                        </td>
                        <td className={`num ${all.changePct > 0 ? "text-up-ink" : "text-down-ink"}`}>{fmtPct(all.changePct, 1)}</td>
                        <td className="num">{fmtNumber(series.rates.length)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <section aria-labelledby="reading-a-pair" className="prose mt-12">
        <h2 id="reading-a-pair">How to read a pair</h2>
        <p>
          A pair is written base/quote. EUR/USD at 1.0800 means one euro buys 1.08 US dollars. When the number rises the
          base currency has gained against the quote currency; when it falls it has lost. Buying a pair is buying the
          base and selling the quote, and selling it is the reverse.
        </p>
        <p>
          Four of these pairs are the ECB&rsquo;s own reference rates: EUR/USD, EUR/GBP, EUR/JPY and EUR/CHF. The other
          ten are calculated from two euro rates for the same day, which is how USD/JPY or GBP/USD can be shown although
          the ECB quotes neither. USD/MXN begins on {fmtDate(rangeStats(getSeries("USDMXN")).first.date)}, the first day
          the ECB&rsquo;s file has a rate for the peso; the rest begin on {fmtDate(dataset.firstDate)}.
        </p>
        <p>
          The grouping into majors, crosses and exotics is a market convention, not an official list. For how much a
          one-pip move in each pair is worth, see <Link href="/guides/pips-and-pip-value">what a pip is and what it is worth</Link>,
          and for the largest and most traded pairs worldwide see <Link href="/guides/who-trades-forex">who trades forex</Link>.
        </p>
      </section>
      <AdSlot name="page-end" />
    </Container>
  );
}
