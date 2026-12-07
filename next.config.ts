import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// The known slugs of each dynamic section, read from the same files the pages use.
const read = <T,>(file: string): T => JSON.parse(readFileSync(join(process.cwd(), "src/data", file), "utf8")) as T;
const slugs = read<{ guides: string[]; scenarios: string[] }>("slugs.json");
const pairs = read<{ base: string; quote: string }[]>("pairs.json").map((p) => `${p.base}-${p.quote}`.toLowerCase());

/** A path segment that is not one of the known slugs. */
const unknown = (known: string[]) => `((?!(?:${known.join("|")})$)[^/]+)`;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return {
      // An unknown slug under a dynamic route would otherwise be answered with status 200.
      beforeFiles: [
        { source: `/guides/:slug${unknown(slugs.guides)}`, destination: "/not-found-page" },
        { source: `/scenarios/:slug${unknown(slugs.scenarios)}`, destination: "/not-found-page" },
        { source: `/pairs/:slug${unknown(pairs)}`, destination: "/not-found-page" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // The rate files change only when the data is refreshed.
        source: "/data/rates/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
