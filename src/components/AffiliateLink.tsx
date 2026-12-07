import type { ReactNode } from "react";
import { affiliates, type AffiliateId } from "@/data/affiliates";
import { site } from "@/site.config";

/**
 * The only place a commercial link is rendered. Uses the owner's tracking link when
 * one is set for the program in site.config.ts, and the plain product URL otherwise,
 * so the link is useful to the reader either way.
 */
export function AffiliateLink({ id, children, className }: { id: AffiliateId; children?: ReactNode; className?: string }) {
  const entry = affiliates[id];
  const tracking = site.monetization.affiliateLinks[entry.program];
  return (
    <a
      href={tracking || entry.url}
      rel="sponsored nofollow noopener"
      target="_blank"
      data-affiliate={id}
      className={className}
    >
      {children ?? entry.name}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
