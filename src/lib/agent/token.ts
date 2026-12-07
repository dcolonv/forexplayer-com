// The token that carries an agent session between requests, so the server keeps nothing.
// It holds the session's setup and the list of actions taken, packed into bytes,
// compressed and encrypted with AES-256-GCM. Encryption hides the pair and dates of a
// blind session from the agent, and the authentication tag rejects any edited token.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";

const FORMAT = 1;
const AAD = Buffer.from("forexplayer-agent-session");

export const ACTION_CODE = { buy: 1, sell: 2, close: 3, end: 4 } as const;
export type ActionCode = (typeof ACTION_CODE)[keyof typeof ACTION_CODE];

export type LoggedAction = {
  /** Days since day 0 when the action was taken. */
  day: number;
  code: ActionCode;
  /** Risk in hundredths of a percent (100 = 1%). Orders only. */
  risk: number;
  /** Stop distance in hundredths of a pip. Orders only. */
  stop: number;
  /** Target in hundredths of R, 0 for none. Orders only. */
  target: number;
};

export type RunSetup = {
  /** Index into `pairs`. */
  pair: number;
  /** Index of day 0 in the pair's series. */
  start: number;
  /** Days to play. */
  days: number;
  leverage: number;
  /** Assumed spread in tenths of a pip. */
  spread: number;
  blind: boolean;
  /** Days of history returned before day 0. */
  history: number;
  /** 1 + index into `scenarios`, or 0. */
  scenario: number;
};

export type RunState = {
  setup: RunSetup;
  /** Days since day 0 now. */
  day: number;
  actions: LoggedAction[];
};

export class TokenError extends Error {}

// ── Key ─────────────────────────────────────────────────────────────────────

/**
 * AGENT_TOKEN_SECRET wherever it is set, as it must be on Vercel. Elsewhere a key made when
 * the process starts, so a local server works without setup; its tokens stop working on
 * restart. The key is kept on globalThis because route handlers and pages are bundled
 * separately, each with its own copy of this module, and must share it.
 */
function key(): Buffer {
  const secret = process.env.AGENT_TOKEN_SECRET;
  if (secret && secret.length >= 32) return createHash("sha256").update(secret).digest();
  if (process.env.VERCEL) throw new Error("AGENT_TOKEN_SECRET is not set");
  const store = globalThis as { __forexPlayerAgentKey?: Buffer };
  store.__forexPlayerAgentKey ??= randomBytes(32);
  return store.__forexPlayerAgentKey;
}

// ── Packing ─────────────────────────────────────────────────────────────────

function pack(state: RunState): Buffer {
  const { setup, actions } = state;
  const orders = actions.filter((a) => a.code === ACTION_CODE.buy || a.code === ACTION_CODE.sell).length;
  const buf = Buffer.alloc(16 + actions.length * 3 + orders * 8);
  let o = 0;
  o = buf.writeUInt8(FORMAT, o);
  o = buf.writeUInt8(setup.blind ? 1 : 0, o);
  o = buf.writeUInt8(setup.pair, o);
  o = buf.writeUInt8(setup.scenario, o);
  o = buf.writeUInt16BE(setup.start, o);
  o = buf.writeUInt16BE(setup.days, o);
  o = buf.writeUInt8(setup.leverage, o);
  o = buf.writeUInt16BE(setup.spread, o);
  o = buf.writeUInt16BE(setup.history, o);
  o = buf.writeUInt16BE(state.day, o);
  o = buf.writeUInt8(0, o); // reserved
  // Actions follow until the end of the buffer.
  for (const a of actions) {
    o = buf.writeUInt16BE(a.day, o);
    o = buf.writeUInt8(a.code, o);
    if (a.code === ACTION_CODE.buy || a.code === ACTION_CODE.sell) {
      o = buf.writeUInt16BE(a.risk, o);
      o = buf.writeUInt32BE(a.stop, o);
      o = buf.writeUInt16BE(a.target, o);
    }
  }
  return buf;
}

function unpack(buf: Buffer): RunState {
  if (buf.length < 16 || buf.readUInt8(0) !== FORMAT) throw new TokenError("unknown token format");
  const setup: RunSetup = {
    blind: buf.readUInt8(1) === 1,
    pair: buf.readUInt8(2),
    scenario: buf.readUInt8(3),
    start: buf.readUInt16BE(4),
    days: buf.readUInt16BE(6),
    leverage: buf.readUInt8(8),
    spread: buf.readUInt16BE(9),
    history: buf.readUInt16BE(11),
  };
  const day = buf.readUInt16BE(13);
  const actions: LoggedAction[] = [];
  let o = 16;
  while (o < buf.length) {
    const actionDay = buf.readUInt16BE(o);
    const code = buf.readUInt8(o + 2) as ActionCode;
    o += 3;
    if (code === ACTION_CODE.buy || code === ACTION_CODE.sell) {
      actions.push({ day: actionDay, code, risk: buf.readUInt16BE(o), stop: buf.readUInt32BE(o + 2), target: buf.readUInt16BE(o + 6) });
      o += 8;
    } else if (code === ACTION_CODE.close || code === ACTION_CODE.end) {
      actions.push({ day: actionDay, code, risk: 0, stop: 0, target: 0 });
    } else {
      throw new TokenError("unknown action in token");
    }
  }
  return { setup, day, actions };
}

// ── Encryption ──────────────────────────────────────────────────────────────

export function encodeToken(state: RunState): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(AAD);
  const body = Buffer.concat([cipher.update(deflateRawSync(pack(state))), cipher.final()]);
  return Buffer.concat([iv, body, cipher.getAuthTag()]).toString("base64url");
}

export function decodeToken(token: string): RunState {
  if (!/^[A-Za-z0-9_-]{40,}$/.test(token)) throw new TokenError("not a session token");
  const raw = Buffer.from(token, "base64url");
  if (raw.length < 12 + 16 + 4) throw new TokenError("not a session token");
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    decipher.setAAD(AAD);
    decipher.setAuthTag(raw.subarray(raw.length - 16));
    const packed = Buffer.concat([decipher.update(raw.subarray(12, raw.length - 16)), decipher.final()]);
    return unpack(inflateRawSync(packed, { maxOutputLength: 64 * 1024 }));
  } catch (error) {
    if (error instanceof TokenError) throw error;
    throw new TokenError("the token was changed, cut short, or made by another server");
  }
}
