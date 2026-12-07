"use client";

import { useEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent } from "react";
import { groupLabels, pairById, pairLongName, pairs, type PairGroup } from "@/data/pairs";
import { equityOf, LENGTH_OPTIONS, openPnl, summarize } from "@/lib/engine";
import { fmtDate, fmtMoney, fmtNumber, fmtPct, fmtRate, fmtSignedMoney } from "@/lib/format";
import { saveSession } from "@/lib/history";
import { buildQuery, defaultConfig, parseQuery, randomStart } from "@/lib/player-config";
import {
  dateAt,
  isIsoDate,
  movingAverage,
  offsetToIso,
  startBounds,
  toSeries,
  WINDOW,
  type RawSeries,
  type Series,
  type SeriesWindow,
} from "@/lib/series";
import { RateChart, type ChartMarker } from "./RateChart";
import { Report, SessionHistory } from "./Report";
import { initialState, reducer, settingsOf, SPEEDS } from "./state";
import { Ticket } from "./Ticket";

export type PlayerInitial = {
  pairId: string;
  /** ISO date of the first playable day. */
  start: string;
  /** Days to play; null runs to the end of the data. */
  length: number | null;
  /** The chart window ending on `start`, so the server can draw the first frame. */
  window: SeriesWindow;
};

const seriesCache = new Map<string, Promise<Series>>();

function loadSeries(pairId: string): Promise<Series> {
  let hit = seriesCache.get(pairId);
  if (!hit) {
    hit = fetch(`/data/rates/${pairId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<RawSeries>;
      })
      .then(toSeries);
    hit.catch(() => seriesCache.delete(pairId));
    seriesCache.set(pairId, hit);
  }
  return hit;
}

const label = "wide block text-[0.66rem] font-semibold text-deck-muted";
const round = "inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-deck-line bg-deck-raised px-3 text-deck-text hover:border-amber disabled:cursor-not-allowed disabled:opacity-40";

function Icon({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const icons = {
  play: "M8 5.1v13.8a1 1 0 0 0 1.5.9l11.3-6.9a1 1 0 0 0 0-1.8L9.5 4.2A1 1 0 0 0 8 5.1Z",
  pause: "M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z",
  step: "M6 5.1v13.8a1 1 0 0 0 1.5.9l9-6.9a1 1 0 0 0 0-1.6l-9-7.1A1 1 0 0 0 6 5.1ZM17.5 4.5H20v15h-2.5z",
  restart: "M12 5V2.2L7.5 6 12 9.8V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7Z",
};

function Meter({ name, value, tone }: { name: string; value: string; tone?: string }) {
  return (
    <div className="min-w-0">
      <dt className="wide text-[0.6rem] font-semibold text-deck-muted">{name}</dt>
      <dd className={`truncate font-mono text-[0.98rem] font-medium tnum ${tone ?? "text-deck-text"}`}>{value}</dd>
    </div>
  );
}

const groupOrder: PairGroup[] = ["major", "cross", "exotic"];

export function Player({ initial }: { initial: PlayerInitial }) {
  const initialPair = pairById(initial.pairId) ?? pairs[0];
  const pageDefault = useMemo(() => defaultConfig(initialPair, initial.start, initial.length), [initialPair, initial.start, initial.length]);
  const [state, dispatch] = useReducer(reducer, pageDefault, initialState);
  const [dateError, setDateError] = useState<string | null>(null);
  const saved = useRef<object | null>(null);

  const { series, session, config } = state;
  const pair = state.pair ?? initialPair;

  // First load: read the address bar, then fetch the pair it asks for.
  useEffect(() => {
    let cancelled = false;
    const request = parseQuery(window.location.search);
    const pairId = request.pairId ?? initial.pairId;
    loadSeries(pairId)
      .then((loaded) => {
        if (cancelled) return;
        if (request.blind && request.startIndex === undefined) {
          request.startIndex = randomStart(loaded, request.length === undefined ? initial.length : request.length);
        }
        dispatch({ type: "loaded", pair: pairById(pairId)!, series: loaded, request });
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: "load-failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [initial.pairId, initial.length]);

  // A change of pair: fetch its data, keep the same start date (or a new hidden one in blind mode).
  const pendingPair = state.pendingPair;
  const blind = config.blind;
  const length = config.length;
  useEffect(() => {
    if (!pendingPair) return;
    let cancelled = false;
    loadSeries(pendingPair)
      .then((loaded) => {
        if (cancelled) return;
        const request = blind ? { startIndex: randomStart(loaded, length) } : {};
        dispatch({ type: "loaded", pair: pairById(pendingPair)!, series: loaded, request });
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: "load-failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [pendingPair, blind, length]);

  // Playback clock.
  useEffect(() => {
    if (!state.playing) return;
    const id = window.setInterval(() => dispatch({ type: "tick" }), 1000 / state.speed);
    return () => window.clearInterval(id);
  }, [state.playing, state.speed]);

  // Keep the address in step with the setup, so a session can be shared or reloaded.
  const query = state.pair && series ? buildQuery(config, pageDefault, state.pair, series) : null;
  useEffect(() => {
    if (query === null || query === window.location.search) return;
    window.history.replaceState(null, "", `${window.location.pathname}${query}${window.location.hash}`);
  }, [query]);

  // Remember a finished session in this browser.
  useEffect(() => {
    if (!session?.ended || !series || !state.pair || saved.current === session) return;
    saved.current = session;
    if (session.index === session.startIndex) return;
    const summary = summarize(session, series);
    saveSession({
      t: Date.now(),
      pair: state.pair.label,
      from: dateAt(series, session.startIndex),
      to: dateAt(series, session.index),
      days: summary.days,
      returnPct: summary.returnPct,
      trades: summary.trades,
      expectancyR: summary.expectancyR,
      href: `${window.location.pathname}${buildQuery({ ...config, blind: false }, pageDefault, state.pair, series)}`,
    });
  }, [session, series, state.pair, config, pageDefault]);

  // What the chart shows: the server's window until the data arrives, then the live session.
  const view = useMemo(() => {
    if (!series || !session) {
      const w = initial.window;
      return {
        rates: w.rates,
        dates: w.offsets.map(offsetToIso),
        startAt: w.rates.length - 1,
        ma20: undefined,
        ma50: undefined,
        markers: [] as ChartMarker[],
        levels: undefined,
      };
    }
    const to = session.index;
    const from = Math.max(0, to - WINDOW);
    const markers: ChartMarker[] = [];
    for (const t of session.trades) {
      if (t.entryIndex >= from) markers.push({ i: t.entryIndex - from, rate: series.rates[t.entryIndex], kind: t.direction === 1 ? "buy" : "sell" });
      if (t.exitIndex >= from) markers.push({ i: t.exitIndex - from, rate: series.rates[t.exitIndex], kind: "exit" });
    }
    const p = session.position;
    if (p && p.entryIndex >= from) markers.push({ i: p.entryIndex - from, rate: p.entryMid, kind: p.direction === 1 ? "buy" : "sell" });
    return {
      rates: series.rates.slice(from, to + 1),
      dates: series.offsets.slice(from, to + 1).map(offsetToIso),
      startAt: session.startIndex - from,
      ma20: state.ma20 ? movingAverage(series.rates, 20, from, to) : undefined,
      ma50: state.ma50 ? movingAverage(series.rates, 50, from, to) : undefined,
      markers,
      levels: p ? { entry: p.entryPrice, stop: p.stop, target: p.target } : undefined,
    };
  }, [series, session, initial.window, state.ma20, state.ma50]);

  const ready = Boolean(series && session);
  const ended = Boolean(session?.ended);
  const settings = settingsOf({ config, pair });
  const nowRate = view.rates[view.rates.length - 1];
  const prevRate = view.rates[view.rates.length - 2] ?? nowRate;
  const change = nowRate - prevRate;
  const day = session ? session.index - session.startIndex : 0;
  const totalDays = session ? session.endIndex - session.startIndex : (initial.length ?? 0);
  const today = view.dates[view.dates.length - 1];
  const equity = series && session ? equityOf(session, series, settings) : 10_000;
  const open = series && session?.position ? openPnl(session.position, series, session.index, settings) : 0;
  const bounds = series ? startBounds(series) : null;
  const minDate = series && bounds ? dateAt(series, bounds.min) : initial.window.firstDate;
  const maxDate = series && bounds ? dateAt(series, bounds.max) : initial.window.lastDate;

  function changeDate(value: string) {
    if (!series) return;
    if (!isIsoDate(value) || value < minDate || value > maxDate) {
      setDateError(`Pick a date between ${fmtDate(minDate)} and ${fmtDate(maxDate)}.`);
      return;
    }
    setDateError(null);
    dispatch({ type: "setup", request: { start: value, blind: false } });
  }

  function newRandom() {
    if (!series) return;
    setDateError(null);
    dispatch({ type: "setup", request: { startIndex: randomStart(series, config.length) } });
  }

  // Shortcuts work only while focus is inside the Player, and never while typing in a field.
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || tag === "SUMMARY") return;
    if (event.key === " ") {
      if (tag === "BUTTON" || tag === "A") return;
      event.preventDefault();
      dispatch({ type: "toggle" });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      dispatch({ type: "pause" });
      dispatch({ type: "step", days: 1 });
    } else if (event.key === "b" || event.key === "B") dispatch({ type: "open", direction: 1 });
    else if (event.key === "s" || event.key === "S") dispatch({ type: "open", direction: -1 });
    else if (event.key === "c" || event.key === "C") dispatch({ type: "close" });
  }

  return (
    <div>
      <section
        aria-label="Forex replay player"
        onKeyDown={onKeyDown}
        className="on-deck rounded-2xl bg-deck p-3 text-deck-text shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_24px_48px_-24px_rgba(22,24,29,0.55)] sm:p-5"
      >
        {/* Setup */}
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
          <div className="col-span-2 sm:w-44">
            <label htmlFor="fp-pair" className={label}>
              Pair
            </label>
            <select
              id="fp-pair"
              name="pair"
              className="field mt-1"
              value={state.pendingPair ?? pair.id}
              onChange={(e) => dispatch({ type: "request-pair", pairId: e.target.value })}
            >
              {groupOrder.map((group) => (
                <optgroup key={group} label={groupLabels[group]}>
                  {pairs
                    .filter((p) => p.group === group)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="sm:w-44">
            <label htmlFor="fp-start" className={label}>
              Start date
            </label>
            {config.blind ? (
              <p id="fp-start" className="field mt-1 text-deck-muted">
                Hidden
              </p>
            ) : (
              <input
                id="fp-start"
                name="start"
                type="date"
                className="field mt-1"
                value={config.start}
                min={minDate}
                max={maxDate}
                disabled={!ready}
                aria-invalid={dateError !== null}
                aria-describedby={dateError ? "fp-date-problem" : undefined}
                onChange={(e) => changeDate(e.target.value)}
              />
            )}
          </div>
          <div className="sm:w-36">
            <label htmlFor="fp-length" className={label}>
              Session length
            </label>
            <select
              id="fp-length"
              name="length"
              className="field mt-1"
              value={config.length === null ? "all" : String(config.length)}
              disabled={!ready}
              onChange={(e) => dispatch({ type: "setup", request: { length: e.target.value === "all" ? null : Number(e.target.value) } })}
            >
              {LENGTH_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} days
                </option>
              ))}
              <option value="all">To the end</option>
            </select>
          </div>
          <button type="button" disabled={!ready} onClick={newRandom} className="h-[2.65rem] rounded-md border border-deck-line bg-deck-raised px-3 text-[0.92rem] font-semibold hover:border-amber disabled:opacity-40">
            Random start
          </button>
          <label className="flex h-[2.65rem] cursor-pointer items-center gap-2 rounded-md border border-deck-line bg-deck-raised px-3 text-[0.92rem] font-semibold hover:border-amber">
            <input
              type="checkbox"
              className="h-4 w-4 accent-amber"
              checked={config.blind}
              disabled={!ready}
              onChange={(e) => {
                setDateError(null);
                dispatch({
                  type: "setup",
                  request: e.target.checked && series ? { blind: true, startIndex: randomStart(series, config.length) } : { blind: false },
                });
              }}
            />
            Blind mode
          </label>
        </div>
        <p id="fp-date-problem" role="alert" className={dateError ? "mt-2 text-[0.85rem] text-down" : "hidden"}>
          {dateError}
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0">
            {/* Display */}
            <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div>
                <h2 translate="no" className="wide text-[1.35rem] font-extrabold leading-none text-deck-text">
                  {pair.label}
                </h2>
                <p className="mt-1 text-[0.82rem] text-deck-muted">
                  {pairLongName(pair)} · {pair.source === "ecb" ? "ECB reference rate" : "calculated from ECB reference rates"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[1.7rem] font-semibold leading-none text-amber tnum">{fmtRate(nowRate, pair.decimals)}</p>
                <p className="mt-1 font-mono text-[0.82rem] tnum text-deck-muted">
                  <span className={change > 0 ? "text-up" : change < 0 ? "text-down" : ""}>
                    {fmtPct((change / prevRate) * 100)} · {change >= 0 ? "+" : "−"}
                    {fmtNumber(Math.abs(change) / pair.pip, 0)} pips
                  </span>{" "}
                  on the day
                </p>
              </div>
            </div>

            <RateChart
              pairLabel={pair.label}
              decimals={pair.decimals}
              rates={view.rates}
              dates={view.dates}
              slots={WINDOW + 1}
              ma20={view.ma20}
              ma50={view.ma50}
              levels={view.levels}
              markers={view.markers}
              blind={config.blind}
              startAt={view.startAt}
            />

            {/* Transport */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" className={round} disabled={!ready} onClick={() => dispatch({ type: "restart" })} aria-label="Restart this session">
                <Icon d={icons.restart} />
              </button>
              <button
                type="button"
                disabled={!ready || ended}
                onClick={() => dispatch({ type: "toggle" })}
                aria-label={state.playing ? "Pause" : "Play"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-amber px-5 font-semibold text-ink hover:bg-amber-deep disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon d={state.playing ? icons.pause : icons.play} />
                <span aria-hidden="true">{state.playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                className={round}
                disabled={!ready || ended}
                onClick={() => {
                  dispatch({ type: "pause" });
                  dispatch({ type: "step", days: 1 });
                }}
                aria-label="Next day"
              >
                <Icon d={icons.step} />
              </button>
              <button
                type="button"
                className={`${round} text-[0.85rem] font-semibold`}
                disabled={!ready || ended}
                onClick={() => {
                  dispatch({ type: "pause" });
                  dispatch({ type: "step", days: 5 });
                }}
              >
                +5 days
              </button>
              <fieldset className="ml-1 flex items-center rounded-full border border-deck-line bg-deck-raised p-1">
                <legend className="sr-only">Speed, in days per second</legend>
                {SPEEDS.map((s) => (
                  <label key={s} className="cursor-pointer">
                    <input type="radio" name="fp-speed" className="peer sr-only" checked={state.speed === s} onChange={() => dispatch({ type: "speed", value: s })} />
                    <span className="block rounded-full px-2.5 py-1.5 font-mono text-[0.82rem] text-deck-muted peer-checked:bg-deck-text peer-checked:text-deck peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-amber">
                      {s}×
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                type="button"
                disabled={!ready || ended}
                onClick={() => dispatch({ type: "end" })}
                className="ml-auto h-11 rounded-full border border-deck-line px-4 text-[0.88rem] font-semibold text-deck-muted hover:border-down hover:text-deck-text disabled:cursor-not-allowed disabled:opacity-40"
              >
                End session
              </button>
            </div>

            {/* Counter */}
            <div className="mt-3">
              <div className="flex items-baseline justify-between gap-4 font-mono text-[0.82rem] tnum text-deck-muted">
                <span>
                  {config.blind && !ended ? "Date hidden" : fmtDate(today)}
                </span>
                <span>
                  Day {day} of {totalDays}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-deck-raised" aria-hidden="true">
                <div className="h-full rounded-full bg-amber" style={{ width: `${totalDays > 0 ? Math.min(100, (day / totalDays) * 100) : 0}%` }} />
              </div>
            </div>

            {/* Account */}
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-deck-line bg-deck-raised px-4 py-3 sm:grid-cols-4">
              <Meter name="Balance" value={fmtMoney(session ? session.balance : 10_000)} />
              <Meter name="Equity" value={fmtMoney(equity)} />
              <Meter name="Open result" value={session?.position ? fmtSignedMoney(open) : "—"} tone={open > 0 ? "text-up" : open < 0 ? "text-down" : undefined} />
              <Meter name="Margin in use" value={session?.position ? fmtMoney(session.position.margin) : "—"} />
            </dl>
          </div>

          <div className="min-w-0">
            <Ticket state={state} dispatch={dispatch} pair={pair} series={series} session={session} />
            <p className="mt-3 hidden text-[0.78rem] leading-relaxed text-deck-muted lg:block">
              Keyboard, while the Player has focus: <kbd className="font-mono text-deck-text">Space</kbd> play or pause ·{" "}
              <kbd className="font-mono text-deck-text">→</kbd> next day · <kbd className="font-mono text-deck-text">B</kbd> buy ·{" "}
              <kbd className="font-mono text-deck-text">S</kbd> sell · <kbd className="font-mono text-deck-text">C</kbd> close
            </p>
          </div>
        </div>

        {state.loadFailed ? (
          <p role="alert" className="mt-4 rounded-lg border border-down/60 bg-down/10 px-3 py-2 text-[0.92rem]">
            The exchange-rate data did not load, so the Player cannot run yet.{" "}
            <button type="button" className="font-semibold underline" onClick={() => window.location.reload()}>
              Try again
            </button>
          </p>
        ) : null}

        <p aria-live="polite" className={state.notice ? "mt-3 rounded-lg bg-deck-raised px-3 py-2 font-mono text-[0.85rem] text-deck-text" : "sr-only"}>
          {state.notice ?? ""}
        </p>

        {series && session?.ended && state.pair ? (
          <Report
            session={session}
            series={series}
            pair={state.pair}
            blind={config.blind}
            shareHref={buildQuery({ ...config, blind: false }, pageDefault, state.pair, series) || "?"}
            onReplay={() => dispatch({ type: "restart" })}
            onRandom={newRandom}
          />
        ) : null}
      </section>

      <SessionHistory />
    </div>
  );
}
