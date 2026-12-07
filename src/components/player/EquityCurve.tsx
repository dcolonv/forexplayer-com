import { fmtMoney } from "@/lib/format";

/** The account's equity day by day, on the deck. Pure, so it renders on the server too. */
export function EquityCurve({ equity, start }: { equity: number[]; start: number }) {
  if (equity.length < 2) return null;
  const lo = Math.min(...equity, start);
  const hi = Math.max(...equity, start);
  const span = hi - lo || 1;
  const x = (i: number) => (i / (equity.length - 1)) * 1000;
  const y = (v: number) => 190 - ((v - lo) / span) * 180;
  const d = equity.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const up = equity[equity.length - 1] >= start;
  return (
    <figure className="m-0">
      <figcaption className="wide text-[0.62rem] font-semibold text-deck-muted">Equity, day by day</figcaption>
      <svg
        viewBox="0 0 1000 200"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Equity from ${fmtMoney(start)} to ${fmtMoney(equity[equity.length - 1])}, lowest ${fmtMoney(lo)}, highest ${fmtMoney(hi)}.`}
        className="mt-1 h-24 w-full rounded-md border border-deck-line bg-[#15181d]"
      >
        <line x1="0" x2="1000" y1={y(start)} y2={y(start)} stroke="#a5a9b4" strokeDasharray="4 5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" stroke={up ? "#36c27b" : "#ff6b5e"} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}
