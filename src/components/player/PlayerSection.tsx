import { AdSlot } from "@/components/AdSlot";
import { pairById } from "@/data/pairs";
import { getSeries, seriesWindow } from "@/lib/rates.server";
import { clampStart, indexOnOrAfter } from "@/lib/series";
import { site } from "@/site.config";
import { Player } from "./Player";

type Props = {
  pairId: string;
  /** ISO date of the first playable day; snaps forward to a published day. */
  start: string;
  /** Session length in days; null plays to the end of the data. */
  length: number | null;
};

/**
 * The Player with its first frame drawn on the server, followed by the sponsor line
 * and the ad position that belong under it. Used by the home, pair and scenario pages.
 */
export function PlayerSection({ pairId, start, length }: Props) {
  const pair = pairById(pairId);
  if (!pair) throw new Error(`Unknown pair ${pairId}`);
  const series = getSeries(pair.id);
  const found = indexOnOrAfter(series, start);
  const index = clampStart(series, found < 0 ? series.rates.length - 1 : found);
  const sponsor = site.monetization.sponsor;
  return (
    <div>
      <Player initial={{ pairId: pair.id, start, length, window: seriesWindow(series, index) }} />
      {sponsor ? (
        <p className="mt-3 text-[0.88rem] text-muted">
          <span className="wide mr-2 text-[0.66rem] font-bold">Supported by</span>
          <a href={sponsor.url} rel="sponsored noopener" target="_blank" className="font-semibold text-ink underline">
            {sponsor.name}
          </a>
          {sponsor.line ? `. ${sponsor.line}` : ""}
        </p>
      ) : null}
      <AdSlot name="below-report" />
    </div>
  );
}
