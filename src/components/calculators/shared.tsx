"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, type ComponentType, type ReactNode } from "react";
import { groupLabels, pairs, type PairGroup } from "@/data/pairs";
import { ACCOUNT_CURRENCIES } from "@/lib/calc";

/** Field values as typed, keyed by the short names used in the address bar. */
export type Values = Record<string, string>;

/**
 * Wraps a calculator form so that it starts from the values in the address bar.
 * The fallback is the same form with its defaults, so the page's HTML always carries
 * the default example worked out, for readers and crawlers that do not run scripts.
 */
export function withUrlState<P extends { initial: Values }>(Form: ComponentType<P>): ComponentType<Omit<P, "initial">> {
  const render = (props: Omit<P, "initial">, initial: Values) => <Form {...({ ...props, initial } as P)} />;
  function FromUrl(props: Omit<P, "initial">) {
    const params = useSearchParams();
    const initial: Values = {};
    params.forEach((value, key) => {
      if (value.length <= 24) initial[key] = value;
    });
    return render(props, initial);
  }
  return function WithUrlState(props: Omit<P, "initial">) {
    return (
      <Suspense fallback={render(props, {})}>
        <FromUrl {...props} />
      </Suspense>
    );
  };
}

/** Defaults overridden by any matching value from the address bar. */
export function merge<T extends Values>(defaults: T, initial: Values): T {
  const out: Values = { ...defaults };
  for (const key of Object.keys(defaults)) if (typeof initial[key] === "string") out[key] = initial[key];
  return out as T;
}

/** Keeps the address in step with the form, so a calculation can be shared or bookmarked. */
export function useUrlSync(values: Values, defaults: Values) {
  const query = Object.keys(values)
    .filter((key) => values[key] !== defaults[key] && values[key] !== "")
    .map((key) => `${key}=${encodeURIComponent(values[key])}`)
    .join("&");
  useEffect(() => {
    const next = query ? `?${query}` : "";
    if (next === window.location.search) return;
    window.history.replaceState(null, "", `${window.location.pathname}${next}${window.location.hash}`);
  }, [query]);
}

/** Reads a typed number. A comma is accepted as the decimal mark. */
export function parse(text: string): number {
  const cleaned = text.trim().replace(/\s/g, "").replace(",", ".");
  if (cleaned === "" || !/^-?\d*\.?\d+$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

/** The message for a field that must be a number greater than zero, or null when it is fine. */
export function problem(name: string, value: number, max?: { limit: number; text: string }): string | null {
  if (!Number.isFinite(value) || value <= 0) return `${name} must be a number greater than zero.`;
  if (max && value > max.limit) return `${name} ${max.text}`;
  return null;
}

/** A conversion rate for display in an editable field: enough digits, no trailing zeros. */
export function rateForField(value: number): string {
  if (!Number.isFinite(value)) return "";
  const digits = value >= 100 ? 2 : value >= 1 ? 6 : 8;
  return String(Number(value.toFixed(digits)));
}

export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: ReactNode; error?: string | null; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.9rem] font-semibold">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[0.85rem] text-down-ink">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[0.8rem] leading-snug text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function NumberInput({ id, value, onChange, error, placeholder }: { id: string; value: string; onChange: (value: string) => void; error?: string | null; placeholder?: string }) {
  return (
    <input
      id={id}
      name={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      className="field"
      value={value}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : `${id}-hint`}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

const groupOrder: PairGroup[] = ["major", "cross", "exotic"];

export function PairSelect({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <select id={id} name={id} className="field" value={value} onChange={(event) => onChange(event.target.value)}>
      {groupOrder.map((group) => (
        <optgroup key={group} label={groupLabels[group]}>
          {pairs
            .filter((pair) => pair.group === group)
            .map((pair) => (
              <option key={pair.id} value={pair.id}>
                {pair.label}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

export function AccountSelect({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <select id={id} name={id} className="field" value={value} onChange={(event) => onChange(event.target.value)}>
      {ACCOUNT_CURRENCIES.map((code) => (
        <option key={code} value={code}>
          {code}
        </option>
      ))}
    </select>
  );
}

export function asAccount(code: string): (typeof ACCOUNT_CURRENCIES)[number] {
  return (ACCOUNT_CURRENCIES as readonly string[]).includes(code) ? (code as (typeof ACCOUNT_CURRENCIES)[number]) : "USD";
}

/** The two-column frame every calculator uses: the form on paper, the answer on the deck. */
export function CalculatorFrame({ form, children, label }: { form: ReactNode; children: ReactNode; label: string }) {
  return (
    <section aria-label={label} className="grid overflow-hidden rounded-2xl border border-rule bg-[#fbf9f4] md:grid-cols-2">
      <form className="grid content-start gap-4 p-5 sm:grid-cols-2 sm:p-6" onSubmit={(event) => event.preventDefault()} noValidate>
        {form}
      </form>
      <div aria-live="polite" className="bg-deck p-5 text-deck-text sm:p-6">
        {children}
      </div>
    </section>
  );
}

export function Headline({ name, value, note }: { name: string; value: string; note?: ReactNode }) {
  return (
    <div>
      <p className="wide text-[0.68rem] font-semibold text-deck-muted">{name}</p>
      <p className="mt-1 break-words font-mono text-[2rem] font-semibold leading-tight text-amber tnum sm:text-[2.3rem]">{value}</p>
      {note ? <p className="mt-1 text-[0.9rem] text-deck-muted">{note}</p> : null}
    </div>
  );
}

export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-5 divide-y divide-deck-line/70 border-t border-deck-line/70">
      {rows.map(([name, value]) => (
        <div key={name} className="flex items-baseline justify-between gap-4 py-2">
          <dt className="text-[0.9rem] text-deck-muted">{name}</dt>
          <dd className="text-right font-mono text-[0.95rem] tnum">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function NoResult() {
  return <p className="text-[0.97rem] text-deck-muted">Correct the fields marked on the left and the result will appear here.</p>;
}
