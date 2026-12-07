import { CORS_HEADERS, describeApi, preflight } from "@/lib/agent/api";

// The API's description. It reads nothing from the request, so it is built once with the site.
export function GET() {
  return Response.json(describeApi(), { headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=3600" } });
}

export const OPTIONS = preflight;
