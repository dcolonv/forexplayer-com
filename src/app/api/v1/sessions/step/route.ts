import { handlePost, preflight, stepSchema } from "@/lib/agent/api";
import { stepRun } from "@/lib/agent/run";

/** Takes one action on the current day and moves the session forward. */
export function POST(request: Request) {
  return handlePost(request, stepSchema, stepRun);
}

export const OPTIONS = preflight;
