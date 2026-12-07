// The guides, in reading order. Hubs, the sitemap, the feed and llms.txt all read this list.

import { guide as practiseForexWithoutMoney } from "./practise-forex-without-money";
import { guide as whatIsBarReplay } from "./what-is-bar-replay";
import { guide as forexReplayToolsCompared } from "./forex-replay-tools-compared";
import { guide as readingYourSessionReport } from "./reading-your-session-report";
import { guide as positionSizingOnePercentRule } from "./position-sizing-one-percent-rule";
import { guide as pipsAndPipValue } from "./pips-and-pip-value";
import { guide as leverageAndMargin } from "./leverage-and-margin";
import { guide as riskRewardAndWinRate } from "./risk-reward-and-win-rate";
import { guide as drawdownAndRecovery } from "./drawdown-and-recovery";
import { guide as whoTradesForex } from "./who-trades-forex";
import { guide as howManyForexTradersLoseMoney } from "./how-many-forex-traders-lose-money";
import slugs from "@/data/slugs.json";
import type { Guide } from "./types";

export const guides: Guide[] = [
  practiseForexWithoutMoney,
  whatIsBarReplay,
  forexReplayToolsCompared,
  readingYourSessionReport,
  positionSizingOnePercentRule,
  pipsAndPipValue,
  leverageAndMargin,
  riskRewardAndWinRate,
  drawdownAndRecovery,
  whoTradesForex,
  howManyForexTradersLoseMoney,
];

// next.config.ts reads src/data/slugs.json to send unknown addresses to a 404. Fail the build if it drifts.
if ([...slugs.guides].sort().join() !== guides.map((g) => g.slug).sort().join()) {
  throw new Error("src/data/slugs.json does not list the same guides as src/content/guides/index.ts");
}

export function guideBySlug(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

export function guidePath(guide: Pick<Guide, "slug">): string {
  return `/guides/${guide.slug}`;
}
