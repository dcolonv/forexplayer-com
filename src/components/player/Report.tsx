import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Pair } from "@/data/pairs";
import { summarize, type Session, type Trade } from "@/lib/engine";
import { fmtDate, fmtDateShort, fmtLots, fmtMoney, fmtNumber, fmtPct, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import { clearSessions, readSessions, serverSessions, subscribeSessions } from "@/lib/history";
import { dateAt, type Series } from "@/lib/series";

const reasonLabel: Record<Trade["reason"], string> = {
  manual: "Closed by hand",
  stop: "Stop",
  target: "Target",
  closeout: "Margin close-out",
  end: "Session end",
};

function Stat({ name, value, hint, tone }: { name: string; value: string; hint?: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-deck-line bg-deck px-3 py-2.5">
      <dt className="wide text-[0.62rem] font-semibold text-deck-muted">{name}</dt>
      <dd className={`mt-0.5 font-mono text-lg font-semibold tnum ${tone ?? "text-deck-text"}`}>{value}</dd>
      {hint ? <dd className="text-[0.75rem] leading-snug text-deck-muted">{hint}</dd> : null}
    </div>
  );
}

function EquityCurve({ equity, start }: { equity: number[]; start: number }) {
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

type ReportProps = {
  session: Session;
  series: Series;
  pair: Pair;
  blind: boolean;
  shareHref: string;
  onReplay: () => void;
  onRandom: () => void;
};

const endTitle: Record<NonNullable<Session["ended"]>, string> = {
  length: "Session complete",
  manual: "Session ended",
  data: "End of the data",
  wiped: "Account wiped out",
};

export function Report({ session, series, pair, blind, shareHref, onReplay, onRandom }: ReportProps) {
  const [copied, setCopied] = useState(false);
  const s = summarize(session, series);
  const tone = s.totalPnl > 0 ? "text-up" : s.totalPnl < 0 ? "text-down" : "text-deck-text";
  const from = dateAt(series, session.startIndex);
  const to = dateAt(series, session.index);
  const dash = "—";

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(shareHref, window.location.href).toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section aria-labelledby="fp-report-title" className="mt-5 rounded-xl border border-deck-line bg-deck-raised p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <p className="wide text-[0.66rem] font-semibold text-amber">{endTitle[session.ended ?? "manual"]}</p>
          <h3 id="fp-report-title" className="display mt-1 text-2xl font-bold text-deck-text">
            <span className={`font-mono tnum ${tone}`}>{fmtPct(s.returnPct)}</span> in {s.days} {s.days === 1 ? "day" : "days"}
          </h3>
          <p className="mt-1 text-[0.92rem] text-deck-muted">
            {blind ? "The dates were hidden. This was " : ""}
            {pair.label} from {fmtDate(from)} to {fmtDate(to)}. Over the same days the pair itself moved{" "}
            <span className="font-mono tnum text-deck-text">{fmtPct(s.pairChangePct)}</span>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onReplay} className="rounded-lg border border-deck-line px-3 py-2 text-[0.9rem] font-semibold hover:border-amber">
            Replay these days
          </button>
          <button type="button" onClick={onRandom} className="rounded-lg bg-amber px-3 py-2 text-[0.9rem] font-semibold text-ink hover:bg-amber-deep">
            New random period
          </button>
          <button type="button" onClick={copy} className="rounded-lg border border-deck-line px-3 py-2 text-[0.9rem] font-semibold hover:border-amber">
            {copied ? "Link copied" : "Copy link"}
          </button>
        </div>
      </div>

      {session.ended === "wiped" ? (
        <p className="mt-3 rounded-lg border border-down/60 bg-down/10 px-3 py-2 text-[0.9rem] leading-snug text-deck-text">
          The last loss was larger than the account.{" "}
          {session.shortfall > 0.005 ? `The balance was set to zero and ${fmtMoney(session.shortfall)} was written off, as negative balance protection would do. ` : ""}
          Retail accounts in the EU and the UK have that protection by rule; the risk disclosure US dealers must give says
          a customer may lose more than they deposit.{" "}
          <Link href="/guides/leverage-and-margin" className="underline">
            Leverage and margin explained
          </Link>
          .
        </p>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat name="Final equity" value={fmtMoney(s.finalEquity)} hint={`${fmtSignedMoney(s.totalPnl)} on ${fmtMoney(session.startBalance, "USD", 0)}`} tone={tone} />
        <Stat name="Trades" value={String(s.trades)} hint={s.trades ? `${s.wins} won, ${s.losses} lost` : "None taken"} />
        <Stat name="Win rate" value={s.winRate === null ? dash : fmtPct(s.winRate, 0, false)} />
        <Stat
          name="Expectancy"
          value={s.expectancyR === null ? dash : fmtR(s.expectancyR)}
          hint="Average result per trade, in units of risk"
        />
        <Stat
          name="Average win / loss"
          value={`${s.avgWinR === null ? dash : fmtR(s.avgWinR)} / ${s.avgLossR === null ? dash : fmtR(s.avgLossR)}`}
        />
        <Stat
          name="Profit factor"
          value={s.profitFactor === null ? dash : Number.isFinite(s.profitFactor) ? s.profitFactor.toFixed(2) : "No losses"}
          hint="Money won divided by money lost"
        />
        <Stat name="Largest drawdown" value={fmtPct(-s.maxDrawdownPct, 1)} hint="Deepest fall from a peak in equity" />
        <Stat name="Longest losing run" value={`${s.longestLosingStreak} ${s.longestLosingStreak === 1 ? "trade" : "trades"}`} />
        <Stat name="Time in the market" value={fmtPct(s.exposurePct, 0, false)} hint="Days with a position open" />
      </dl>

      <div className="mt-4">
        <EquityCurve equity={session.equity} start={session.startBalance} />
      </div>

      {session.trades.length > 0 ? (
        <div className="mt-4 overflow-x-auto rounded-lg border border-deck-line">
          <table className="w-full min-w-[40rem] border-collapse text-left text-[0.85rem]">
            <caption className="sr-only">Trades in this session</caption>
            <thead className="bg-deck text-deck-muted">
              <tr>
                {["#", "Side", "Size", "In", "Out", "Days", "Closed by", "Result", "R"].map((h) => (
                  <th key={h} scope="col" className="wide px-2.5 py-2 text-[0.62rem] font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono tnum">
              {session.trades.map((t, i) => (
                <tr key={`${t.entryIndex}-${i}`} className="border-t border-deck-line/60">
                  <td className="px-2.5 py-1.5 text-deck-muted">{i + 1}</td>
                  <td className={`px-2.5 py-1.5 ${t.direction === 1 ? "text-up" : "text-down"}`}>{t.direction === 1 ? "Long" : "Short"}</td>
                  <td className="px-2.5 py-1.5">{fmtLots(t.units)}</td>
                  <td className="px-2.5 py-1.5">
                    {fmtRate(t.entryPrice, pair.decimals)} <span className="text-deck-muted">{fmtDateShort(dateAt(series, t.entryIndex))}</span>
                  </td>
                  <td className="px-2.5 py-1.5">
                    {fmtRate(t.exitPrice, pair.decimals)} <span className="text-deck-muted">{fmtDateShort(dateAt(series, t.exitIndex))}</span>
                  </td>
                  <td className="px-2.5 py-1.5">{fmtNumber(t.exitIndex - t.entryIndex)}</td>
                  <td className="px-2.5 py-1.5 font-sans">{reasonLabel[t.reason]}</td>
                  <td className={`px-2.5 py-1.5 ${t.pnl > 0 ? "text-up" : "text-down"}`}>{fmtSignedMoney(t.pnl)}</td>
                  <td className={`px-2.5 py-1.5 ${t.pnl > 0 ? "text-up" : "text-down"}`}>{fmtR(t.r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <p className="mt-4 text-[0.85rem] leading-relaxed text-deck-muted">
        One session is a small sample: a good or bad result here says little on its own.{" "}
        <Link href="/guides/reading-your-session-report" className="text-deck-text underline">
          How to read these numbers
        </Link>
        . The Player works from one rate a day; for intraday charts see{" "}
        <Link href="/guides/forex-replay-tools-compared" className="text-deck-text underline">
          replay tools compared
        </Link>
        .
      </p>
    </section>
  );
}

/** The last ten finished sessions, from this browser's own storage. */
export function SessionHistory() {
  const sessions = useSyncExternalStore(subscribeSessions, readSessions, serverSessions);
  // Clearing cannot be undone, so it asks once.
  const [confirming, setConfirming] = useState(false);
  if (sessions.length === 0) return null;
  return (
    <section aria-labelledby="fp-history-title" className="mt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="fp-history-title" className="wide text-[0.75rem] font-bold text-muted">
          Your last sessions on this device
        </h2>
        {confirming ? (
          <span className="flex shrink-0 items-baseline gap-3 text-[0.85rem]">
            <span className="text-muted">Delete this list?</span>
            <button
              type="button"
              onClick={() => {
                clearSessions();
                setConfirming(false);
              }}
              className="font-semibold text-down-ink underline hover:text-ink"
            >
              Delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="text-muted underline hover:text-ink">
              Keep
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="shrink-0 text-[0.85rem] text-muted underline hover:text-ink">
            Clear
          </button>
        )}
      </div>
      <div className="table-wrap mt-2">
        <table>
          <thead>
            <tr>
              <th scope="col">Pair</th>
              <th scope="col">Period</th>
              <th scope="col" className="num">Days</th>
              <th scope="col" className="num">Trades</th>
              <th scope="col" className="num">Expectancy</th>
              <th scope="col" className="num">Return</th>
              <th scope="col">
                <span className="sr-only">Replay</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((r) => (
              <tr key={r.t}>
                <th scope="row">{r.pair}</th>
                <td>
                  {fmtDateShort(r.from)} to {fmtDateShort(r.to)}
                </td>
                <td className="num">{r.days}</td>
                <td className="num">{r.trades}</td>
                <td className="num">{r.expectancyR === null ? "—" : fmtR(r.expectancyR)}</td>
                <td className={`num ${r.returnPct > 0 ? "text-up-ink" : r.returnPct < 0 ? "text-down-ink" : ""}`}>{fmtPct(r.returnPct)}</td>
                <td>
                  <a href={r.href} className="underline">
                    Replay
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-[0.82rem] text-muted">Kept in this browser only. Nothing is sent to a server.</p>
    </section>
  );
}
