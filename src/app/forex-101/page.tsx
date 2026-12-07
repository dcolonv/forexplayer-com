import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { PlayerSection } from "@/components/player/PlayerSection";
import { Container, Faq, PageIntro, SectionTitle, Sources } from "@/components/ui";
import { firstReplay, forex101 } from "@/content/forex-101";
import { fmtDate } from "@/lib/format";
import { articleSchema, breadcrumbSchema, faqSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { WINDOW } from "@/lib/series";

const { path, title, description, published, updated, chapters, glossary, faq, sources } = forex101;

export const metadata = pageMetadata({
  title: forex101.metaTitle,
  description,
  path,
  article: { published, modified: updated },
});

const number = (i: number) => String(i + 1).padStart(2, "0");

// The rows that follow the chapters in the track list.
const extras = [
  { href: "#first-replay", label: "Your first replay" },
  { href: "#glossary", label: "Forex terms, one line each" },
  { href: "#questions", label: "Common questions" },
];

export default function Forex101Page() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Forex 101", path },
  ];

  return (
    <Container>
      <JsonLd data={graph(articleSchema({ title, description, path, published, modified: updated }), breadcrumbSchema(crumbs), faqSchema(faq))} />
      <article>
        <PageIntro crumbs={crumbs} eyebrow="Start here" title={title} lead={forex101.lead} updated={updated} />

        <nav aria-labelledby="track-list" className="on-deck rounded-2xl bg-deck p-5 text-deck-text sm:p-7">
          <h2 id="track-list" className="wide text-[0.72rem] font-bold text-amber">
            Track list <span className="sr-only">(the contents of this page)</span>
          </h2>
          <ol className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((chapter, i) => (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  className="flex items-baseline gap-3 border-b border-deck-line py-2.5 text-[0.98rem] hover:text-amber"
                >
                  <span aria-hidden="true" className="font-mono text-[0.8rem] font-semibold text-amber tnum">
                    {number(i)}
                  </span>
                  {chapter.short}
                </a>
              </li>
            ))}
            {extras.map((extra) => (
              <li key={extra.href}>
                <a
                  href={extra.href}
                  className="flex items-baseline gap-3 border-b border-deck-line py-2.5 text-[0.98rem] text-deck-muted hover:text-amber"
                >
                  <span aria-hidden="true" className="w-[1.2rem] text-center text-[0.7rem] text-amber">
                    ▶
                  </span>
                  {extra.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]">
          <div className="min-w-0">
            <section aria-labelledby="in-short" className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
              <h2 id="in-short" className="wide text-[0.75rem] font-bold text-amber-ink">
                In short
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-muted">
                {forex101.keyPoints.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </section>

            {chapters.map((chapter, i) => (
              <section key={chapter.id} id={chapter.id} aria-labelledby={`${chapter.id}-title`} className="mt-14">
                <p className="font-mono text-[0.85rem] font-semibold text-amber-ink tnum">
                  <span className="sr-only">Chapter </span>
                  {number(i)}
                </p>
                <h2 id={`${chapter.id}-title`} className="display mt-1 text-[1.65rem] font-bold sm:text-[1.95rem]">
                  {chapter.title}
                </h2>
                <div className="prose mt-5">{chapter.body}</div>
                {chapter.widget}
                {chapter.deeper ? (
                  <div className="linked mt-6 border-l-2 border-amber pl-4">
                    <p className="wide text-[0.68rem] font-bold text-muted">Go deeper</p>
                    <ul className="mt-1.5 space-y-1 text-[0.97rem]">
                      {chapter.deeper.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href}>{link.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {i === 3 ? <AdSlot name="guide-mid" /> : null}
              </section>
            ))}
          </div>

          <aside className="hidden min-w-0 lg:block lg:pt-1">
            <div className="sticky top-6 space-y-6">
              <nav aria-labelledby="on-this-page">
                <h2 id="on-this-page" className="wide text-[0.72rem] font-bold text-muted">
                  On this page
                </h2>
                <ol className="mt-3 space-y-1.5 border-l border-rule pl-4 text-[0.9rem]">
                  {chapters.map((chapter, i) => (
                    <li key={chapter.id}>
                      <a href={`#${chapter.id}`} className="flex gap-2.5 text-muted hover:text-ink hover:underline">
                        <span aria-hidden="true" className="font-mono text-[0.78rem] tnum">
                          {number(i)}
                        </span>
                        {chapter.short}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <a
                href="#first-replay"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.92rem] font-semibold text-paper hover:bg-ink/85"
              >
                <span aria-hidden="true" className="text-amber">
                  ▶
                </span>
                Skip to the Player
              </a>
            </div>
          </aside>
        </div>

        <section id="first-replay" aria-labelledby="first-replay-title" className="mt-16">
          <SectionTitle id="first-replay-title" kicker="Now try it">
            Your first replay
          </SectionTitle>
          <p className="mt-3 max-w-2xl text-ink/80">
            The Player is loaded with EUR/USD from {fmtDate(firstReplay.start)} for {firstReplay.length} trading days, with
            the {WINDOW} days before them already on the chart. Press play and watch, or set a risk and a stop and place a
            trade. The account is paper and nothing here uses real money.
          </p>
          <div className="mt-6">
            <PlayerSection pairId={firstReplay.pairId} start={firstReplay.start} length={firstReplay.length} />
          </div>
        </section>

        <section id="glossary" aria-labelledby="glossary-title" className="mt-16">
          <SectionTitle id="glossary-title" kicker="Glossary">
            Forex terms, one line each
          </SectionTitle>
          <dl className="linked mt-6 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {glossary.map((entry) => (
              <div key={entry.term} className="border-t border-rule py-3">
                <dt className="font-semibold">{entry.term}</dt>
                <dd className="mt-0.5 text-[0.95rem] text-ink/80">{entry.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="questions" aria-labelledby="questions-title" className="mt-16">
          <SectionTitle id="questions-title" kicker="Questions">
            What beginners ask
          </SectionTitle>
          <div className="mt-6">
            <Faq items={faq} />
          </div>
        </section>

        <Sources items={sources} />

        <p className="mt-6 max-w-3xl text-[0.88rem] text-muted">
          This page is general education, not advice about what to trade. It was researched and written with AI assistance
          and checked against the sources listed above.{" "}
          <Link href="/editorial-policy" className="underline">
            How pages are made
          </Link>
          .
        </p>

        <AdSlot name="guide-end" />
        <NewsletterSignup />
      </article>
    </Container>
  );
}
