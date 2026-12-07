import raw from "./pairs.json";

export type PairGroup = "major" | "cross" | "exotic";

export type Pair = {
  /** Six letters, e.g. "EURUSD". Also the name of the data file. */
  id: string;
  /** URL form, e.g. "eur-usd". */
  slug: string;
  /** Display form, e.g. "EUR/USD". */
  label: string;
  base: string;
  quote: string;
  /** "ecb": the published euro reference rate. "calculated": derived from two of them. */
  source: "ecb" | "calculated";
  group: PairGroup;
  /** Default assumed spread in pips. An assumption the visitor can change, not a quote. */
  spread: number;
  /** Decimals shown for a rate. */
  decimals: number;
  /** Size of one pip in the quote currency. */
  pip: number;
};

export const currencyNames: Record<string, string> = {
  EUR: "euro",
  USD: "US dollar",
  JPY: "Japanese yen",
  GBP: "pound sterling",
  CHF: "Swiss franc",
  AUD: "Australian dollar",
  CAD: "Canadian dollar",
  NZD: "New Zealand dollar",
  ZAR: "South African rand",
  MXN: "Mexican peso",
};

export function pipSize(quote: string): number {
  return quote === "JPY" ? 0.01 : 0.0001;
}

export const pairs: Pair[] = (raw as Omit<Pair, "slug" | "label" | "pip">[]).map((p) => ({
  ...p,
  slug: `${p.base}-${p.quote}`.toLowerCase(),
  label: `${p.base}/${p.quote}`,
  pip: pipSize(p.quote),
}));

export const defaultPair = pairs[0];

export function pairById(id: string | null | undefined): Pair | undefined {
  if (!id) return undefined;
  const key = id.toUpperCase().replace(/[^A-Z]/g, "");
  return pairs.find((p) => p.id === key);
}

export function pairBySlug(slug: string): Pair | undefined {
  return pairs.find((p) => p.slug === slug);
}

/** "Euro / US dollar" */
export function pairLongName(pair: Pair): string {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return `${cap(currencyNames[pair.base])} / ${currencyNames[pair.quote]}`;
}

export const groupLabels: Record<PairGroup, string> = {
  major: "Majors",
  cross: "Crosses",
  exotic: "Exotics",
};
