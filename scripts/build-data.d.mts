// Types for build-data.mjs, so the tests can import it.
export const EPOCH: string;
export function dayOffset(isoDate: string): number;
export function roundTo(value: number, decimals: number): number;
export type EcbRow = { date: string; rates: Record<string, number> };
export function parseEcbCsv(text: string): EcbRow[];
export function buildPair(
  rows: EcbRow[],
  pair: { id: string; base: string; quote: string },
): { pair: string; epoch: string; d: number[]; r: number[]; q: number[] };
