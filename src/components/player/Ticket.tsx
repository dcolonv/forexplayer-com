import type { Dispatch } from "react";
import type { Pair } from "@/data/pairs";
import { checkOrder, exitPriceFor, LEVERAGE_OPTIONS, openPnl, TARGET_OPTIONS, type Session } from "@/lib/engine";
import { fmtLots, fmtMoney, fmtNumber, fmtR, fmtRate, fmtSignedMoney } from "@/lib/format";
import type { Series } from "@/lib/series";
import { settingsOf, type PlayerAction, type PlayerState } from "./state";

const label = "wide block text-[0.66rem] font-semibold text-deck-muted";

function Row({ name, value, tone }: { name: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <dt className="text-[0.85rem] text-deck-muted">{name}</dt>
      <dd className={`font-mono text-[0.92rem] tnum ${tone ?? "text-deck-text"}`}>{value}</dd>
    </div>
  );
}

type Props = {
  state: PlayerState;
  dispatch: Dispatch<PlayerAction>;
  pair: Pair;
  series: Series | null;
  session: Session | null;
};

/** The order ticket while flat, the position card while a trade is open. */
export function Ticket({ state, dispatch, pair, series, session }: Props) {
  const ready = Boolean(series && session);
  const settings = settingsOf({ config: state.config, pair });
  const position = session?.position ?? null;

  if (series && session && position) {
    const mid = series.rates[session.index];
    const pnl = openPnl(position, series, session.index, settings);
    const r = position.riskUsd > 0 ? pnl / position.riskUsd : 0;
    const tone = pnl > 0 ? "text-up" : pnl < 0 ? "text-down" : "text-deck-text";
    return (
      <div className="rounded-xl border border-deck-line bg-deck-raised p-4">
        <div className="flex items-center justify-between">
          <h3 className="wide text-[0.72rem] font-bold text-deck-muted">Open position</h3>
          <span className={`wide rounded-sm px-1.5 py-0.5 text-[0.66rem] font-bold text-deck ${position.direction === 1 ? "bg-up" : "bg-down"}`}>
            {position.direction === 1 ? "Long" : "Short"}
          </span>
        </div>
        <p className={`mt-2 font-mono text-2xl font-semibold tnum ${tone}`}>
          {fmtSignedMoney(pnl)} <span className="text-base font-medium">{fmtR(r)}</span>
        </p>
        <dl className="mt-2 divide-y divide-deck-line/60">
          <Row name="Size" value={`${fmtNumber(position.units)} units (${fmtLots(position.units)} lots)`} />
          <Row name="Entry" value={fmtRate(position.entryPrice, pair.decimals)} />
          <Row name="Stop" value={fmtRate(position.stop, pair.decimals)} tone="text-down" />
          <Row name="Target" value={position.target === null ? "None" : fmtRate(position.target, pair.decimals)} tone={position.target === null ? undefined : "text-up"} />
          <Row name="Risk at the stop" value={fmtMoney(position.riskUsd)} />
          <Row name="Days held" value={String(session.index - position.entryIndex)} />
        </dl>
        <button
          type="button"
          onClick={() => dispatch({ type: "close" })}
          className="mt-3 w-full rounded-lg bg-deck-text px-4 py-3 font-semibold text-deck hover:bg-white"
        >
          Close at {fmtRate(exitPriceFor(position.direction, mid, settings), pair.decimals)}
        </button>
        <p className="mt-2 text-[0.78rem] leading-snug text-deck-muted">
          The stop and target are checked once a day against the published rate. A rate beyond the level closes the trade
          at that rate, so a loss can be larger than 1R.
        </p>
      </div>
    );
  }

  const ended = Boolean(session?.ended);
  const lastDay = Boolean(session && !session.ended && session.index >= session.endIndex);
  const preview =
    series && session && !ended
      ? checkOrder(session, series, settings, {
          direction: 1,
          riskPct: Number(state.riskPct),
          stopPips: Number(state.stopPips),
          targetR: state.targetR,
        })
      : null;
  const mid = series && session ? series.rates[session.index] : null;
  const disabled = !ready || ended || lastDay;
  const problem = state.error ?? (preview && !preview.ok && preview.code !== "last-day" ? preview.message : null);
  const riskBad = preview !== null && !preview.ok && preview.code === "risk";
  const stopBad = preview !== null && !preview.ok && preview.code === "stop";

  return (
    <div className="rounded-xl border border-deck-line bg-deck-raised p-4">
      <h3 className="wide text-[0.72rem] font-bold text-deck-muted">Order ticket</h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="fp-risk" className={label}>
            Risk, %
          </label>
          <input
            id="fp-risk"
            name="risk"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="field mt-1"
            value={state.riskPct}
            disabled={disabled}
            aria-invalid={riskBad}
            aria-describedby={problem ? "fp-ticket-problem" : undefined}
            onChange={(e) => dispatch({ type: "field", name: "riskPct", value: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="fp-stop" className={label}>
            Stop, pips
          </label>
          <input
            id="fp-stop"
            name="stop"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="field mt-1"
            value={state.stopPips}
            disabled={disabled}
            aria-invalid={stopBad}
            aria-describedby={problem ? "fp-ticket-problem" : undefined}
            onChange={(e) => dispatch({ type: "field", name: "stopPips", value: e.target.value })}
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="fp-target" className={label}>
            Target
          </label>
          <select
            id="fp-target"
            name="target"
            className="field mt-1"
            value={state.targetR === null ? "none" : String(state.targetR)}
            disabled={disabled}
            onChange={(e) => dispatch({ type: "target", value: e.target.value === "none" ? null : Number(e.target.value) })}
          >
            <option value="none">No target</option>
            {TARGET_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}R ({r} × the stop distance)
              </option>
            ))}
          </select>
        </div>
      </div>

      <dl className="mt-3 divide-y divide-deck-line/60">
        <Row name="Size" value={preview?.ok ? `${fmtNumber(preview.units)} units (${fmtLots(preview.units)} lots)` : "—"} />
        <Row name="Risk at the stop" value={preview?.ok ? fmtMoney(preview.riskUsd) : "—"} />
        <Row name="Margin needed" value={preview?.ok ? fmtMoney(preview.margin) : "—"} />
      </dl>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => dispatch({ type: "open", direction: 1 })}
          className="rounded-lg bg-up px-3 py-3 font-semibold text-deck hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Buy{mid !== null ? ` ${fmtRate(mid + (settings.spreadPips * settings.pip) / 2, pair.decimals)}` : ""}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => dispatch({ type: "open", direction: -1 })}
          className="rounded-lg bg-down px-3 py-3 font-semibold text-deck hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sell{mid !== null ? ` ${fmtRate(mid - (settings.spreadPips * settings.pip) / 2, pair.decimals)}` : ""}
        </button>
      </div>

      <p id="fp-ticket-problem" role="alert" className="mt-2 min-h-5 text-[0.82rem] leading-snug text-down">
        {ended ? "" : lastDay ? "This is the last day of the session." : (problem ?? "")}
      </p>

      <details className="mt-1 border-t border-deck-line/60 pt-2 text-[0.88rem]">
        <summary className="cursor-pointer py-1 text-deck-muted hover:text-deck-text">Account settings and overlays</summary>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="fp-leverage" className={label}>
              Leverage
            </label>
            <select
              id="fp-leverage"
              name="leverage"
              className="field mt-1"
              value={state.config.leverage}
              disabled={!ready}
              onChange={(e) => dispatch({ type: "settings", leverage: Number(e.target.value) })}
            >
              {LEVERAGE_OPTIONS.map((l) => (
                <option key={l} value={l}>
                  {l}:1
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fp-spread" className={label}>
              Assumed spread, pips
            </label>
            <input
              id="fp-spread"
              name="spread"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="field mt-1"
              defaultValue={state.config.spreadPips}
              key={`${pair.id}-${state.config.spreadPips}`}
              disabled={!ready}
              onBlur={(e) => {
                const value = Number(e.target.value);
                if (Number.isFinite(value) && value >= 0 && value <= 500) dispatch({ type: "settings", spreadPips: value });
                else e.target.value = String(state.config.spreadPips);
              }}
            />
          </div>
        </div>
        <fieldset className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <legend className="sr-only">Chart overlays</legend>
          {(["ma20", "ma50"] as const).map((name) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 py-1">
              <input
                type="checkbox"
                className="h-4 w-4 accent-amber"
                checked={state[name]}
                onChange={(e) => dispatch({ type: "overlay", name, value: e.target.checked })}
              />
              {name === "ma20" ? "20-day average" : "50-day average"}
            </label>
          ))}
        </fieldset>
        <p className="mt-2 text-[0.78rem] leading-snug text-deck-muted">
          The spread is an assumption, not a quote: real spreads differ by broker and by hour. Financing charges for
          holding overnight are not modelled.
        </p>
      </details>
    </div>
  );
}
