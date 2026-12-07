// Turns the ECB's historical reference-rate file into the per-pair series the site uses.
//
//   node scripts/build-data.mjs             regenerate from data/ecb/eurofxref-hist.csv
//   node scripts/build-data.mjs --download  fetch the current file from the ECB first
//
// Source: https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.zip
// Terms:  https://www.ecb.europa.eu/services/disclaimer/html/index.en.html
//         (free use; the ECB cited as the source; modifications stated)

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.zip";
const csvPath = join(root, "data/ecb/eurofxref-hist.csv");
const outDir = join(root, "public/data/rates");
const generatedDir = join(root, "src/data/generated");

/** Day 0 for every series. The ECB's first reference rates were set on this date. */
export const EPOCH = "1999-01-04";
const DAY_MS = 86_400_000;

export function dayOffset(isoDate) {
  return Math.round((Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${EPOCH}T00:00:00Z`)) / DAY_MS);
}

export function roundTo(value, decimals) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Parses the ECB CSV into rows of { date, rates: { USD: 1.0801, ... } }, oldest first. */
export function parseEcbCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(",").map((s) => s.trim());
  const rows = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(",");
    const date = cells[0].trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const rates = {};
    for (let i = 1; i < header.length; i++) {
      const code = header[i];
      if (!code) continue;
      const raw = (cells[i] ?? "").trim();
      if (raw === "" || raw === "N/A") continue;
      const value = Number(raw);
      if (Number.isFinite(value) && value > 0) rates[code] = value;
    }
    rows.push({ date, rates });
  }
  rows.sort((a, b) => (a.date < b.date ? -1 : 1));
  return rows;
}

/** Units of `code` per euro on a given row. The euro itself is 1. */
function perEuro(row, code) {
  return code === "EUR" ? 1 : row.rates[code];
}

/**
 * Builds one pair's series. A rate for BASE/QUOTE is (QUOTE per euro) / (BASE per euro).
 * Pairs with the euro as base are the ECB's published figures unchanged; the rest are
 * calculated and rounded to six decimals (four when the quote currency is the yen).
 * `q` is the value of one unit of the quote currency in US dollars, omitted when the quote is USD.
 */
export function buildPair(rows, pair) {
  const d = [];
  const r = [];
  const q = [];
  const rateDecimals = pair.quote === "JPY" ? 4 : 6;
  for (const row of rows) {
    const base = perEuro(row, pair.base);
    const quote = perEuro(row, pair.quote);
    const usd = perEuro(row, "USD");
    if (!base || !quote || !usd) continue;
    d.push(dayOffset(row.date));
    r.push(roundTo(quote / base, rateDecimals));
    if (pair.quote !== "USD") q.push(roundTo(usd / quote, 8));
  }
  const out = { pair: pair.id, epoch: EPOCH, d, r };
  if (pair.quote !== "USD") out.q = q;
  return out;
}

function main() {
  if (process.argv.includes("--download")) {
    const zipPath = join(root, "data/ecb/eurofxref-hist.zip");
    console.log(`Downloading ${SOURCE_URL}`);
    execFileSync("curl", ["-fsSL", "-o", zipPath, SOURCE_URL], { stdio: "inherit" });
    execFileSync("unzip", ["-o", "-q", zipPath, "-d", join(root, "data/ecb")], { stdio: "inherit" });
    execFileSync("rm", ["-f", zipPath]);
  }

  const pairs = JSON.parse(readFileSync(join(root, "src/data/pairs.json"), "utf8"));
  const rows = parseEcbCsv(readFileSync(csvPath, "utf8"));
  if (rows.length < 7000) throw new Error(`Only ${rows.length} rows parsed; the source file looks wrong.`);

  mkdirSync(outDir, { recursive: true });
  mkdirSync(generatedDir, { recursive: true });

  for (const pair of pairs) {
    const series = buildPair(rows, pair);
    if (series.d.length < 1000) throw new Error(`${pair.id}: only ${series.d.length} days.`);
    writeFileSync(join(outDir, `${pair.id}.json`), JSON.stringify(series));
    console.log(`${pair.id}  ${series.d.length} days`);
  }

  const last = rows[rows.length - 1];
  const wanted = ["USD", "JPY", "GBP", "CHF", "AUD", "CAD", "NZD", "ZAR", "MXN"];
  const perEuroLatest = { EUR: 1 };
  for (const code of wanted) perEuroLatest[code] = last.rates[code];
  const latest = {
    source: SOURCE_URL,
    firstDate: rows[0].date,
    date: last.date,
    days: rows.length,
    perEuro: perEuroLatest,
  };
  writeFileSync(join(generatedDir, "latest.json"), `${JSON.stringify(latest, null, 2)}\n`);
  console.log(`Latest rates: ${last.date} (${rows.length} days from ${rows[0].date})`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
