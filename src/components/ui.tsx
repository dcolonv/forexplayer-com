import Link from "next/link";
import type { ReactNode } from "react";
import { fmtDate } from "@/lib/format";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.85rem] text-muted">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link href={item.path} className="underline decoration-rule underline-offset-2 hover:text-ink hover:decoration-ink">
                  {item.name}
                </Link>
              )}
              {last ? null : <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageIntro({
  crumbs,
  eyebrow,
  title,
  lead,
  updated,
}: {
  crumbs?: Crumb[];
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  updated?: string;
}) {
  return (
    <header className="pb-6 pt-8 sm:pt-12">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      {eyebrow ? <p className="wide mt-5 text-[0.72rem] font-bold text-amber-ink">{eyebrow}</p> : null}
      <h1 className={`display max-w-3xl text-[2.1rem] font-extrabold sm:text-[2.9rem] ${eyebrow ? "mt-2" : "mt-5"}`}>{title}</h1>
      {lead ? <p className="mt-4 max-w-2xl text-[1.15rem] leading-relaxed text-ink/80">{lead}</p> : null}
      {updated ? (
        <p className="mt-4 text-[0.85rem] text-muted">
          Updated <time dateTime={updated}>{fmtDate(updated)}</time>
        </p>
      ) : null}
    </header>
  );
}

export function SectionTitle({ id, children, kicker }: { id?: string; children: ReactNode; kicker?: string }) {
  return (
    <div>
      {kicker ? <p className="wide text-[0.7rem] font-bold text-amber-ink">{kicker}</p> : null}
      <h2 id={id} className="display mt-1 text-[1.7rem] font-bold sm:text-[2rem]">
        {children}
      </h2>
    </div>
  );
}

export function CardLink({ href, title, children, meta }: { href: string; title: string; children?: ReactNode; meta?: ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-xl border border-rule bg-[#fbf9f4] p-4 transition-colors hover:border-ink"
    >
      {meta ? <span className="font-mono text-[0.78rem] text-muted tnum">{meta}</span> : null}
      <span className="mt-0.5 text-[1.08rem] font-semibold leading-snug group-hover:underline">{title}</span>
      {children ? <span className="mt-1.5 text-[0.93rem] leading-snug text-muted">{children}</span> : null}
    </Link>
  );
}

export type FaqItem = { question: string; answer: string };

/** Questions and answers, visible on the page. Pair with faqSchema() built from the same items. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <dl className="max-w-3xl divide-y divide-rule border-y border-rule">
      {items.map((item) => (
        <div key={item.question} className="py-4">
          <dt className="text-[1.05rem] font-semibold">{item.question}</dt>
          <dd className="mt-1.5 text-ink/80">{item.answer}</dd>
        </div>
      ))}
    </dl>
  );
}

export type Source = { label: string; url: string };

export function Sources({ items }: { items: Source[] }) {
  return (
    <section aria-labelledby="sources-title" className="mt-12 max-w-3xl border-t border-rule pt-6">
      <h2 id="sources-title" className="wide text-[0.75rem] font-bold text-muted">
        Sources
      </h2>
      <ul className="mt-3 space-y-1.5 text-[0.92rem]">
        {items.map((s) => (
          <li key={s.url}>
            <a href={s.url} rel="noopener" className="text-amber-ink underline decoration-1 underline-offset-2 hover:text-ink">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** An external link in running text. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener">
      {children}
    </a>
  );
}

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="rounded-lg border border-rule border-l-4 border-l-amber bg-paper-deep px-4 py-3 text-[0.97rem]">
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1 text-ink/85" : "text-ink/85"}>{children}</div>
    </aside>
  );
}
