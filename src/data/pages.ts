// Every indexable page, in one list. The sitemap and llms.txt are both generated from it,
// so neither can drift from the other or from the content registries.

import { forex101 } from "@/content/forex-101";
import { guidePath, guides } from "@/content/guides";
import { calculators } from "@/data/calculators";
import { pairLongName, pairs } from "@/data/pairs";
import { scenarioPath, scenarios } from "@/data/scenarios";
import { dataset } from "@/lib/rates.server";
import { site } from "@/site.config";

/** The date the site's own pages were last edited. Bump it when templates or trust pages change. */
export const SITE_UPDATED = "2026-12-07";

/** Pages built from the rates change when the data does. */
const dataUpdated = dataset.lastDate > SITE_UPDATED ? dataset.lastDate : SITE_UPDATED;

export type PageEntry = {
  path: string;
  title: string;
  /** One line for llms.txt. */
  summary: string;
  updated: string;
  section: "Tool" | "Scenarios" | "Pairs" | "Calculators" | "Guides" | "About the site";
};

export const pages: PageEntry[] = [
  { path: "/", title: `${site.name}: free forex replay simulator`, summary: site.description, updated: dataUpdated, section: "Tool" },
  {
    path: "/methodology",
    title: "How the Player works",
    summary: "The data source, how pairs are calculated, every simulation rule with its formula, worked examples, and what a daily simulator cannot show.",
    updated: SITE_UPDATED,
    section: "Tool",
  },
  {
    path: "/agents",
    title: "Test a forex trading agent",
    summary:
      "A free HTTP API and MCP server that let an AI agent trade the Player's replays one day at a time, under the same rules, with blind mode and a full report.",
    updated: SITE_UPDATED,
    section: "Tool",
  },
  {
    path: "/scenarios",
    title: "Forex scenarios to replay",
    summary: "The list of historic episodes that can be replayed day by day.",
    updated: SITE_UPDATED,
    section: "Scenarios",
  },
  ...scenarios.map((s): PageEntry => ({ path: scenarioPath(s), title: s.short, summary: s.summary, updated: s.updated, section: "Scenarios" })),
  {
    path: "/pairs",
    title: "Currency pairs: history and replay",
    summary: "All 14 pairs with the latest rate and the highest and lowest daily rate in the data.",
    updated: dataUpdated,
    section: "Pairs",
  },
  ...pairs.map(
    (p): PageEntry => ({
      path: `/pairs/${p.slug}`,
      title: `${p.label} history and replay`,
      summary: `${pairLongName(p)}: daily rates, the ten largest one-day moves, a year-by-year table and a replay simulator.`,
      updated: dataUpdated,
      section: "Pairs",
    }),
  ),
  {
    path: "/calculators",
    title: "Forex calculators",
    summary: "Position size, pip value, margin and risk-reward, each with its formula and worked examples.",
    updated: SITE_UPDATED,
    section: "Calculators",
  },
  ...calculators.map((c): PageEntry => ({ path: `/calculators/${c.slug}`, title: c.name, summary: c.summary, updated: dataUpdated, section: "Calculators" })),
  {
    path: "/guides",
    title: "Forex guides",
    summary: "All guides, grouped into practising, risk and position size, and the market.",
    updated: SITE_UPDATED,
    section: "Guides",
  },
  {
    path: forex101.path,
    title: forex101.title,
    summary: forex101.summary,
    updated: dataset.lastDate > forex101.updated ? dataset.lastDate : forex101.updated,
    section: "Guides",
  },
  ...guides.map((g): PageEntry => ({ path: guidePath(g), title: g.title, summary: g.summary, updated: g.updated, section: "Guides" })),
  { path: "/about", title: `About ${site.name}`, summary: "What the site is, who it is for, how it is made and how it earns money.", updated: SITE_UPDATED, section: "About the site" },
  {
    path: "/editorial-policy",
    title: "Editorial policy",
    summary: "Where facts come from, what is never published, how pages are written and how errors are corrected.",
    updated: SITE_UPDATED,
    section: "About the site",
  },
  { path: "/disclosure", title: "Affiliate and advertising disclosure", summary: "Which links can earn a commission and the status of each program.", updated: SITE_UPDATED, section: "About the site" },
  { path: "/advertise", title: `Advertise on ${site.name}`, summary: "Sponsorship placements and what is not accepted.", updated: SITE_UPDATED, section: "About the site" },
  { path: "/contact", title: `Contact ${site.name}`, summary: "The address for corrections, questions and sponsorship.", updated: SITE_UPDATED, section: "About the site" },
  { path: "/privacy", title: "Privacy policy", summary: "What is recorded on a visit and what stays in the browser.", updated: SITE_UPDATED, section: "About the site" },
  { path: "/terms", title: "Terms of use", summary: "Education only, no advice, no guarantee.", updated: SITE_UPDATED, section: "About the site" },
];
