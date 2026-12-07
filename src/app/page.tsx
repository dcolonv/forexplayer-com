import { Player } from "@/components/player/Player";
import { Container } from "@/components/ui";
import { defaultPair } from "@/data/pairs";
import { DEFAULT_LENGTH } from "@/lib/engine";
import { getSeries, seriesWindow } from "@/lib/rates.server";
import { indexOnOrAfter } from "@/lib/series";

const START = "2015-01-02";

export default function Home() {
  const series = getSeries(defaultPair.id);
  const index = indexOnOrAfter(series, START);
  return (
    <Container className="py-8">
      <h1 className="display text-4xl font-extrabold">Forex replay simulator</h1>
      <div className="mt-6">
        <Player initial={{ pairId: defaultPair.id, start: START, length: DEFAULT_LENGTH, window: seriesWindow(series, index) }} />
      </div>
    </Container>
  );
}
