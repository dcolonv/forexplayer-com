import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { PlayerSection } from "@/components/player/PlayerSection";
import { CardLink, Container, Faq, SectionTitle, type FaqItem } from "@/components/ui";
import { forex101 } from "@/content/forex-101";
import { guidePath, guides } from "@/content/guides";
import { calculators } from "@/data/calculators";
import { defaultPair, pairs } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { DEFAULT_LENGTH, START_BALANCE } from "@/lib/engine";
import { runExample } from "@/lib/examples.server";
import { rateText } from "@/lib/figures.server";
import { fmtDate, fmtMoney, fmtMonth, fmtNumber, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { faqSchema, graph, organizationSchema, webApplicationSchema, websiteSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/site.config";

const START = "2015-01-02";

export const metadata = pageMetadata({
  title: `${site.name}: free forex replay simulator`,
  absoluteTitle: true,
  description: site.description,
  path: "/",
});

// The worked example shown under the rules, run through the Player's own engine.
const example = runExample({ pairId: "USDJPY", date: "2024-07-11", direction: -1, riskPct: 1, stopPips: 200, targetR: 2 });

const faq: FaqItem[] = [
  {
    question: "What is a forex replay simulator?",
    answer:
      "It plays past exchange rates back one step at a time, so you make trading decisions without seeing what comes next. Forex Player does this with one rate per day and a paper account of $10,000: you open and close positions as the days go by, and a report at the end shows how the decisions worked out.",
  },
  {
    question: "Is Forex Player free, and do I need an account?",
    answer:
      "It is free and there is no account, sign-up or download. Your finished sessions are kept in your own browser's storage and are not sent anywhere.",
  },
  {
    question: "Where do the exchange rates come from?",
    answer: `From the European Central Bank's euro foreign exchange reference rates: one rate per currency per working day, from ${fmtDate(dataset.firstDate)} to ${fmtDate(dataset.lastDate)}. Pairs without the euro, such as USD/JPY, are calculated from two reference rates for the same day. The ECB publishes these rates for information only; they are not prices anyone could trade at.`,
  },
  {
    question: "Why is there only one price a day?",
    answer:
      "Because that is what the source publishes, and it can be reused freely. Prices within the day need a licensed data feed. The limit is built into the rules: the Player only ever fills a trade at a published daily rate, so a stop can close well beyond its level. For minute-by-minute replay, the guide to replay tools lists services that have intraday data.",
  },
  {
    question: "If I do well here, will I make money trading?",
    answer:
      "A good session here does not show that. A simulation has no real orders, no changing spreads, no financing costs and none of the pressure of real money, and one session is a small sample. Regulators' figures show that most retail accounts trading leveraged currency products lose money.",
  },
  {
    question: "Can I replay a specific event?",
    answer:
      "Yes. The scenarios load the Player a few weeks before eight historic episodes, including the Swiss franc in January 2015 and the pound after the 2016 referendum. You can also pick any pair and any start date, or use blind mode, which hides the dates and starts at a random point.",
  },
];

const steps = [
  {
    title: "Choose what to replay",
    body: "Pick one of 14 pairs and a start date, press Random start, or switch on blind mode to hide the dates. The chart shows the 180 days before your first day.",
  },
  {
    title: "Press play",
    body: "Each tick adds one trading day. Pause, step a day at a time, jump five days, or run at up to ten days a second.",
  },
  {
    title: "Trade on paper",
    body: "Set the share of the account you are willing to lose and how far away the stop is. The ticket works out the position size and the margin before you buy or sell.",
  },
  {
    title: "Read the report",
    body: "When the session ends you get the return, win rate, expectancy in R, largest drawdown and every trade, with a link that reloads the same days.",
  },
];

const featuredGuides = ["practise-forex-without-money", "what-is-bar-replay", "position-sizing-one-percent-rule", "leverage-and-margin", "reading-your-session-report", "how-many-forex-traders-lose-money"];

export default function Home() {
  const trade = example.trade;
  return (
    <>
      <JsonLd
        data={graph(
          websiteSchema(),
          organizationSchema(),
          webApplicationSchema({ name: site.name, description: site.description, path: "/" }),
          faqSchema(faq),
        )}
      />
      <Container>
        <header className="pb-6 pt-8 sm:pt-12">
          <p className="wide text-[0.72rem] font-bold text-amber-ink">{site.tagline}</p>
          <h1 className="display mt-2 max-w-4xl text-[2.3rem] font-extrabold sm:text-[3.4rem]">Free forex replay simulator</h1>
          <p className="mt-4 max-w-2xl text-[1.15rem] leading-relaxed text-ink/80">
            Replay {fmtNumber(dataset.days)} days of real exchange rates, from {fmtDate(dataset.firstDate)} to{" "}
            {fmtDate(dataset.lastDate)}, one day at a time. Trade on paper with positions sized by risk, then see how your
            decisions held up. No account and nothing to install.
          </p>
          <p className="mt-3 text-[0.98rem] text-ink/80">
            New to currency trading?{" "}
            <Link href="/forex-101" className="font-semibold text-amber-ink underline underline-offset-4 hover:text-ink">
              Start with Forex 101
            </Link>
            , the basics from zero in {forex101.chapters.length} short chapters. Building a trading agent?{" "}
            <Link href="/agents" className="font-semibold text-amber-ink underline underline-offset-4 hover:text-ink">
              Test it on the same replays
            </Link>
            .
          </p>
        </header>

        <PlayerSection pairId={defaultPair.id} start={START} length={DEFAULT_LENGTH} />

        <section aria-labelledby="how-it-works" className="mt-16">
          <SectionTitle id="how-it-works" kicker="How it works">
            Four steps from a blank chart to a report
          </SectionTitle>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
                <span className="font-mono text-[0.85rem] font-semibold text-amber-ink tnum">0{i + 1}</span>
                <h3 className="mt-1 text-[1.1rem] font-semibold">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="rules" className="mt-16 grid gap-x-14 gap-y-8 lg:grid-cols-2">
          <div>
            <SectionTitle id="rules" kicker="The rules in brief">
              One rate a day, and nothing made up between them
            </SectionTitle>
            <div className="prose mt-5">
              <p>
                The Player knows one price a day, so it can only act once a day. Every rule follows from that, and each
                is written down.
              </p>
              <ul>
                <li>
                  You start with {fmtMoney(START_BALANCE, "USD", 0)} on paper and hold one position at a time.
                </li>
                <li>
                  Trades are filled at the day&rsquo;s published rate, plus or minus half an assumed spread that you can
                  change.
                </li>
                <li>
                  Position size comes from your risk: the account share you would lose if the stop were hit exactly,
                  rounded down to 1,000 units.
                </li>
                <li>
                  Stops and targets are checked once a day. If the day&rsquo;s rate is beyond the level, the trade closes
                  at that rate, not at the level, so a loss can be larger than planned.
                </li>
                <li>
                  Leverage starts at 30:1. A position is closed out when the account falls to half its margin, and a
                  loss larger than the account ends the session at zero.
                </li>
                <li>Financing charges for holding a position overnight are not modelled.</li>
              </ul>
              <p>
                <Link href="/methodology">How the Player works</Link> has every rule, the formulas and the limits of the
                data.
              </p>
            </div>
          </div>

          <div>
            <SectionTitle kicker="A worked example">The same numbers the Player gives</SectionTitle>
            <div className="mt-5 rounded-xl border border-rule bg-[#fbf9f4] p-5">
              <p>
                On {fmtDate(example.entryDate)} USD/JPY was {rateText("USDJPY", example.entryDate)}. Sell it with 1% of the
                account at risk, a stop 200 pips away and a target at twice that distance:
              </p>
              <dl className="mt-4 divide-y divide-rule text-[0.97rem]">
                {[
                  ["Position size", `${fmtNumber(example.position.units)} units`],
                  ["Risk if stopped at the level", fmtMoney(example.position.riskUsd)],
                  ["Margin at 30:1", fmtMoney(example.position.margin)],
                  ["Entry", fmtRate(example.position.entryPrice, 2)],
                  ["Stop / target", `${fmtRate(example.position.stop, 2)} / ${example.position.target === null ? "none" : fmtRate(example.position.target, 2)}`],
                  ...(trade && example.exitDate
                    ? [
                        ["Closed", `${fmtDate(example.exitDate)} at ${fmtRate(trade.exitPrice, 2)}`],
                        ["Result", `${fmtSignedMoney(trade.pnl)} (${fmtR(trade.r)})`],
                      ]
                    : []),
                ].map(([name, value]) => (
                  <div key={name} className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-muted">{name}</dt>
                    <dd className="text-right font-mono text-[0.92rem] tnum">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[0.92rem] text-muted">
                The target was {example.position.target === null ? "" : fmtRate(example.position.target, 2)}, but the trade
                closed at the first daily rate beyond it. The same rule works against you when a rate jumps past a stop.{" "}
                <Link href="/?pair=USDJPY&from=2024-07-11" className="underline">
                  Load these days in the Player
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="scenarios" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle id="scenarios" kicker="Scenarios">
              Replay a moment in currency history
            </SectionTitle>
            <Link href="/scenarios" className="text-[0.97rem] font-medium underline underline-offset-4">
              All scenarios
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {scenarios.map((s) => (
              <li key={s.slug}>
                <CardLink href={scenarioPath(s)} title={s.short} meta={`${pairs.find((p) => p.id === s.pairId)?.label} · ${fmtMonth(s.start)}`} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pairs" className="mt-16">
          <SectionTitle id="pairs" kicker="Pairs">
            {pairs.length} pairs, each with its own history page
          </SectionTitle>
          <ul className="mt-6 flex flex-wrap gap-2">
            {pairs.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/pairs/${p.slug}`}
                  className="inline-block rounded-full border border-rule bg-[#fbf9f4] px-3.5 py-1.5 font-mono text-[0.92rem] hover:border-ink"
                >
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="calculators" className="mt-16">
          <SectionTitle id="calculators" kicker="Calculators">
            Work out the numbers before the trade
          </SectionTitle>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {calculators.map((c) => (
              <li key={c.slug}>
                <CardLink href={`/calculators/${c.slug}`} title={c.name}>
                  {c.summary}
                </CardLink>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="guides" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle id="guides" kicker="Guides">
              The arithmetic behind a trade, explained
            </SectionTitle>
            <Link href="/guides" className="text-[0.97rem] font-medium underline underline-offset-4">
              All {guides.length} guides
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredGuides.map((slug) => {
              const guide = guides.find((g) => g.slug === slug);
              return guide ? (
                <li key={slug}>
                  <CardLink href={guidePath(guide)} title={guide.title}>
                    {guide.summary}
                  </CardLink>
                </li>
              ) : null;
            })}
          </ul>
        </section>

        <section aria-labelledby="faq" className="mt-16">
          <SectionTitle id="faq" kicker="Questions">
            What people ask about the Player
          </SectionTitle>
          <div className="mt-6">
            <Faq items={faq} />
          </div>
          <p className="mt-4 max-w-3xl text-[0.95rem] text-muted">
            More detail: <Link href="/guides/forex-replay-tools-compared" className="underline">replay tools compared</Link>,{" "}
            <Link href="/guides/how-many-forex-traders-lose-money" className="underline">how many retail forex traders lose money</Link>{" "}
            and <Link href="/about" className="underline">who publishes this site</Link>.
          </p>
        </section>

        <NewsletterSignup />
        <AdSlot name="page-end" />
      </Container>
    </>
  );
}
