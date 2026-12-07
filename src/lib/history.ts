// Finished sessions, kept in this browser only. Nothing is sent anywhere.
// The key carries a version so the stored shape can change without reading stale data.

const KEY = "forexplayer:sessions:v1";
const EVENT = "forexplayer:sessions";
const LIMIT = 10;

export type SessionRecord = {
  /** When the session ended, in milliseconds. */
  t: number;
  pair: string;
  from: string;
  to: string;
  days: number;
  returnPct: number;
  trades: number;
  expectancyR: number | null;
  /** The address that reloads the same session. */
  href: string;
};

const EMPTY: SessionRecord[] = [];
let cachedRaw: string | null = null;
let cachedList: SessionRecord[] = EMPTY;

function isRecord(value: unknown): value is SessionRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.t === "number" &&
    typeof r.pair === "string" &&
    typeof r.from === "string" &&
    typeof r.to === "string" &&
    typeof r.days === "number" &&
    typeof r.returnPct === "number" &&
    typeof r.trades === "number" &&
    typeof r.href === "string"
  );
}

/** A stable snapshot for useSyncExternalStore: the same array until the stored text changes. */
export function readSessions(): SessionRecord[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed) ? parsed.filter(isRecord).slice(0, LIMIT) : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
}

export function serverSessions(): SessionRecord[] {
  return EMPTY;
}

export function saveSession(record: SessionRecord): void {
  try {
    const next = [record, ...readSessions().filter((r) => r.t !== record.t)].slice(0, LIMIT);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Private browsing or a full disk: the session report still shows, it just is not kept.
  }
}

export function clearSessions(): void {
  try {
    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Nothing to clear.
  }
}

export function subscribeSessions(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
