import Link from "next/link";
import { site } from "@/site.config";

/**
 * Shown before the first commercial link on any page that has one. Worded so that it
 * is true both before and after an affiliate program is switched on.
 */
export function Disclosure() {
  return (
    <p className="rounded-md border border-rule bg-paper-deep px-3.5 py-2.5 text-[0.9rem] text-muted">
      Some links on this page may be affiliate links: if you buy through them, {site.name} may earn a commission, at no
      extra cost to you. It does not change what is said about a product.{" "}
      <Link href="/disclosure" className="underline">
        How this works
      </Link>
      .
    </p>
  );
}
