import { handlePost, preflight, startSchema } from "@/lib/agent/api";
import { startRun } from "@/lib/agent/run";

/** Starts a session. The response carries the token for the next call. */
export function POST(request: Request) {
  return handlePost(request, startSchema, startRun);
}

export const OPTIONS = preflight;
