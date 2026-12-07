import type { ReactNode } from "react";
import type { FaqItem, Source } from "@/components/ui";

export type GuideTopic = "practice" | "risk" | "market";

export const topicLabels: Record<GuideTopic, string> = {
  practice: "Practising",
  risk: "Risk and position size",
  market: "The market",
};

export const topicBlurbs: Record<GuideTopic, string> = {
  practice: "How to rehearse trading decisions without money on the line, and what each way of practising can and cannot show.",
  risk: "The arithmetic that decides how much a trade can cost: pips, position size, margin, risk-reward and drawdown.",
  market: "Who trades currencies, how large the market is, and what regulators' figures say about retail results.",
};

export type GuideSection = {
  /** Anchor for the table of contents: lowercase, hyphenated, unique within the guide. */
  id: string;
  /** The h2. Phrase it as the question a reader asks where that is natural. */
  title: string;
  /** Paragraphs, lists and tables as a fragment. No h2 inside; h3 is fine. */
  body: ReactNode;
};

/**
 * One guide. The file is the article: its facts, its sources and its links.
 * Rules for what may be written are in docs/SPEC.md section 5 and CLAUDE.md.
 */
export type Guide = {
  slug: string;
  /** The h1 and the <title>. */
  title: string;
  /** A shorter <title> for search results, when the h1 is too long for one (55 characters at most). */
  metaTitle?: string;
  /** For the search result: 50 to 160 characters, unique on the site. */
  description: string;
  /** One line for cards on hubs and for llms.txt. */
  summary: string;
  topic: GuideTopic;
  /** ISO dates. `updated` is shown on the page. */
  published: string;
  updated: string;
  /** The answer, in two or three sentences, shown under the title. */
  lead: ReactNode;
  /** Three to five facts that stand on their own when quoted. */
  keyPoints: ReactNode[];
  sections: GuideSection[];
  /** Only questions that are also answered visibly here; they become FAQPage markup. */
  faq?: FaqItem[];
  /** Every page a fact in the guide was read from. */
  sources: Source[];
  /** Two to four onward links with descriptive text. */
  related: { href: string; label: string }[];
  /** True when the guide contains an <AffiliateLink>: shows the disclosure first. */
  affiliate?: boolean;
};
