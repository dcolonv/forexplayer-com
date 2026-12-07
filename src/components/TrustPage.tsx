import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Container, PageIntro } from "@/components/ui";
import { breadcrumbSchema, graph } from "@/lib/schema";

/** A plain text page: breadcrumb, title, an opening line, the date it was last changed, and prose. */
export function TrustPage({ path, name, title, lead, updated, children }: { path: string; name: string; title: string; lead: ReactNode; updated: string; children: ReactNode }) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name, path },
  ];
  return (
    <Container>
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <PageIntro crumbs={crumbs} title={title} lead={lead} updated={updated} />
      <div className="prose">{children}</div>
    </Container>
  );
}
