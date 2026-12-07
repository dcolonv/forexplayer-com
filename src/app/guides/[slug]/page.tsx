import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { AdSlot } from "@/components/AdSlot";
import { Disclosure } from "@/components/Disclosure";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { Container, Faq, PageIntro, Sources } from "@/components/ui";
import { guideBySlug, guidePath, guides } from "@/content/guides";
import { topicLabels } from "@/content/guides/types";
import { articleSchema, breadcrumbSchema, faqSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

// The whole page depends on the slug, so there is no shared shell to show before it.
// Every known slug is prerendered, and this tells Next.js that waiting for the page is intended.
export const instant = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle ?? guide.title,
    description: guide.description,
    path: guidePath(guide),
    article: { published: guide.published, modified: guide.updated },
  });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();

  const path = guidePath(guide);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: guide.title, path },
  ];
  const sameTopic = guides.filter((g) => g.topic === guide.topic && g.slug !== guide.slug);

  return (
    <Container>
      <JsonLd
        data={graph(
          articleSchema({ title: guide.title, description: guide.description, path, published: guide.published, modified: guide.updated }),
          breadcrumbSchema(crumbs),
          ...(guide.faq?.length ? [faqSchema(guide.faq)] : []),
        )}
      />
      <article>
        <PageIntro crumbs={crumbs} eyebrow={topicLabels[guide.topic]} title={guide.title} lead={guide.lead} updated={guide.updated} />

        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]">
          <div className="min-w-0">
            <section aria-labelledby="in-short" className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
              <h2 id="in-short" className="wide text-[0.75rem] font-bold text-amber-ink">
                In short
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-muted">
                {guide.keyPoints.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </section>

            {guide.affiliate ? (
              <div className="mt-6">
                <Disclosure />
              </div>
            ) : null}

            <div className="prose mt-10">
              {guide.sections.map((section, i) => (
                <Fragment key={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
                  {section.body}
                  {i === 0 ? <AdSlot name="guide-mid" /> : null}
                </Fragment>
              ))}
            </div>

            {guide.faq?.length ? (
              <section aria-labelledby="questions" className="mt-12">
                <h2 id="questions" className="display text-[1.6rem] font-bold">
                  Common questions
                </h2>
                <div className="mt-4">
                  <Faq items={guide.faq} />
                </div>
              </section>
            ) : null}

            <Sources items={guide.sources} />

            <p className="mt-6 max-w-3xl text-[0.88rem] text-muted">
              This guide is general education, not advice about what to trade. It was researched and written with AI
              assistance and checked against the sources listed above.{" "}
              <Link href="/editorial-policy" className="underline">
                How guides are made
              </Link>
              .
            </p>

            <AdSlot name="guide-end" />
          </div>

          <aside className="min-w-0 lg:pt-1">
            <div className="space-y-6 lg:sticky lg:top-24">
              {guide.sections.length > 2 ? (
                <nav aria-labelledby="on-this-page" className="hidden lg:block">
                  <h2 id="on-this-page" className="wide text-[0.72rem] font-bold text-muted">
                    On this page
                  </h2>
                  <ol className="mt-3 space-y-2 border-l border-rule pl-4 text-[0.93rem]">
                    {guide.sections.map((section) => (
                      <li key={section.id}>
                        <a href={`#${section.id}`} className="text-muted hover:text-ink hover:underline">
                          {section.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}

              <section aria-labelledby="keep-going" className="rounded-xl border border-rule bg-paper-deep p-5">
                <h2 id="keep-going" className="wide text-[0.72rem] font-bold text-muted">
                  Keep going
                </h2>
                <ul className="mt-3 space-y-2.5 text-[0.97rem]">
                  {guide.related.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.92rem] font-semibold text-paper hover:bg-ink/85"
                >
                  <span aria-hidden="true" className="text-amber">
                    ▶
                  </span>
                  Open the Player
                </Link>
              </section>
            </div>
          </aside>
        </div>

        {sameTopic.length > 0 ? (
          <section aria-labelledby="more-guides" className="mt-14 border-t border-rule pt-8">
            <h2 id="more-guides" className="display text-[1.4rem] font-bold">
              More on {topicLabels[guide.topic].toLowerCase()}
            </h2>
            <ul className="mt-4 grid gap-x-10 gap-y-2 sm:grid-cols-2">
              {sameTopic.map((g) => (
                <li key={g.slug}>
                  <Link href={guidePath(g)} className="underline decoration-rule underline-offset-4 hover:decoration-ink">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <NewsletterSignup />
      </article>
    </Container>
  );
}
