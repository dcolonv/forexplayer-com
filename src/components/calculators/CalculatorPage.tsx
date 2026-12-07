import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { Container, Faq, PageIntro, type FaqItem } from "@/components/ui";
import { calculators } from "@/data/calculators";
import { breadcrumbSchema, faqSchema, graph, webApplicationSchema } from "@/lib/schema";

type Props = {
  slug: string;
  heading: string;
  description: string;
  lead: ReactNode;
  /** The interactive form. */
  children: ReactNode;
  /** The formula and what each term means. */
  working: ReactNode;
  examples: { inputs: string; result: string }[];
  examplesNote?: ReactNode;
  faq: FaqItem[];
  related: { href: string; label: string }[];
};

/** The page around a calculator: the tool first, then how it is worked out, examples and questions. */
export function CalculatorPage({ slug, heading, description, lead, children, working, examples, examplesNote, faq, related }: Props) {
  const path = `/calculators/${slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Calculators", path: "/calculators" },
    { name: heading, path },
  ];
  const others = calculators.filter((c) => c.slug !== slug);
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs), webApplicationSchema({ name: heading, description, path }), faqSchema(faq))} />
      <PageIntro crumbs={crumbs} title={heading} lead={lead} />
      {children}

      <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="prose">
            <h2 id="how-it-is-worked-out">How it is worked out</h2>
            {working}
            <h2 id="worked-examples">Worked examples</h2>
            <div className="table-wrap">
              <table>
                <caption className="sr-only">Worked examples for the {heading.toLowerCase()}</caption>
                <thead>
                  <tr>
                    <th scope="col">Inputs</th>
                    <th scope="col" className="num">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {examples.map((example) => (
                    <tr key={example.inputs}>
                      <td>{example.inputs}</td>
                      <td className="num">{example.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {examplesNote}
          </div>

          <section aria-labelledby="questions" className="mt-12">
            <h2 id="questions" className="display text-[1.6rem] font-bold">
              Common questions
            </h2>
            <div className="mt-4">
              <Faq items={faq} />
            </div>
          </section>
          <p className="mt-6 max-w-3xl text-[0.88rem] text-muted">
            A calculator shows arithmetic, not what to trade. Most retail accounts that trade leveraged currency products
            lose money:{" "}
            <Link href="/guides/how-many-forex-traders-lose-money" className="underline">
              the regulators&rsquo; figures
            </Link>
            .
          </p>
        </div>

        <aside className="min-w-0">
          <div className="space-y-6 lg:sticky lg:top-24">
            <section aria-labelledby="keep-going" className="rounded-xl border border-rule bg-paper-deep p-5">
              <h2 id="keep-going" className="wide text-[0.72rem] font-bold text-muted">
                Keep going
              </h2>
              <ul className="mt-3 space-y-2.5 text-[0.97rem]">
                {related.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="other-calculators" className="rounded-xl border border-rule bg-[#fbf9f4] p-5">
              <h2 id="other-calculators" className="wide text-[0.72rem] font-bold text-muted">
                Other calculators
              </h2>
              <ul className="mt-3 space-y-2.5 text-[0.97rem]">
                {others.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/calculators/${c.slug}`} className="font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </aside>
      </div>
      <AdSlot name="page-end" />
    </Container>
  );
}
