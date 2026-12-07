import { site } from "@/site.config";

// ads.txt exists only once a publisher ID is set in site.config.ts. Until then the
// address answers 404, which is what ad networks expect from a site with no sellers.
export function GET() {
  const client = site.monetization.adsenseClient;
  if (!client) return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const publisher = client.replace(/^ca-/, "");
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
