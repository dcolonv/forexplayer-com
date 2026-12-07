// Number and date formatting with a fixed locale and time zone, so the server and the
// browser always print the same text.

const MINUS = "−";

const dateLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dateShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function toDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** "15 January 2015" */
export function fmtDate(iso: string): string {
  return dateLong.format(toDate(iso));
}

/** "15 Jan 2015" */
export function fmtDateShort(iso: string): string {
  return dateShort.format(toDate(iso));
}

/** "Jan 2015" */
export function fmtMonth(iso: string): string {
  return monthYear.format(toDate(iso));
}

export function fmtRate(value: number, decimals: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtNumber(value: number, decimals = 0): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** "$1,234.56", "−$1,972.59" */
export function fmtMoney(value: number, currency = "USD", decimals = 2): string {
  const abs = Math.abs(value).toLocaleString("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return value < 0 && Math.abs(value) >= 0.5 / 10 ** decimals ? `${MINUS}${abs}` : abs;
}

/** "+$254.45", "−$1,972.59", "$0.00" */
export function fmtSignedMoney(value: number): string {
  const text = fmtMoney(value);
  return value > 0 && text !== "$0.00" ? `+${text}` : text;
}

/** "+2.57%", "−14.40%" */
export function fmtPct(value: number, decimals = 2, signed = true): string {
  const rounded = Math.abs(value).toFixed(decimals);
  const zero = Number(rounded) === 0;
  const sign = zero ? "" : value < 0 ? MINUS : signed ? "+" : "";
  return `${sign}${rounded}%`;
}

/** "+2.57R", "−20.12R" */
export function fmtR(value: number): string {
  const rounded = Math.abs(value).toFixed(2);
  const zero = Number(rounded) === 0;
  const sign = zero ? "" : value < 0 ? MINUS : "+";
  return `${sign}${rounded}R`;
}

/** 6000 → "0.06" */
export function fmtLots(units: number): string {
  return (units / 100_000).toFixed(2);
}

export function fmtPips(value: number): string {
  return `${fmtNumber(value, value % 1 === 0 ? 0 : 1)} ${value === 1 ? "pip" : "pips"}`;
}
