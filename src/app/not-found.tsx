import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <p className="wide text-[0.72rem] font-bold text-amber-ink">Error 404</p>
      <h1 className="display mt-2 text-[2.2rem] font-extrabold sm:text-[3rem]">That page is not on the tape</h1>
      <p className="mt-4 max-w-xl text-[1.1rem] text-ink/80">
        The address may be mistyped, or the page may have moved. These will get you back on track.
      </p>
      <ul className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
        {[
          { href: "/", label: "The Player", note: "Replay real exchange rates" },
          { href: "/scenarios", label: "Scenarios", note: "Historic episodes to replay" },
          { href: "/pairs", label: "Currency pairs", note: "History of 14 pairs" },
          { href: "/calculators", label: "Calculators", note: "Position size, pips, margin" },
          { href: "/guides", label: "Guides", note: "Practice, risk and the market" },
          { href: "/contact", label: "Contact", note: "Report a broken link" },
        ].map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="block rounded-xl border border-rule bg-[#fbf9f4] p-4 hover:border-ink">
              <span className="font-semibold">{item.label}</span>
              <span className="block text-[0.92rem] text-muted">{item.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
