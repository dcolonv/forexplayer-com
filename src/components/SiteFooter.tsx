import Link from "next/link";
import { calculators } from "@/data/calculators";
import { site } from "@/site.config";
import { Wordmark } from "./Wordmark";

const groups: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Practise",
    links: [
      { href: "/", label: "The Player" },
      { href: "/scenarios", label: "Scenarios" },
      { href: "/pairs", label: "Currency pairs" },
      { href: "/agents", label: "Test an AI agent" },
    ],
  },
  {
    title: "Calculators",
    links: calculators.map((c) => ({ href: `/calculators/${c.slug}`, label: c.name.replace(" calculator", "") })),
  },
  {
    title: "Learn",
    links: [
      { href: "/forex-101", label: "Forex 101" },
      { href: "/guides", label: "Guides" },
      { href: "/methodology", label: "How the Player works" },
      { href: "/editorial-policy", label: "Editorial policy" },
    ],
  },
  {
    title: "Site",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/advertise", label: "Advertise" },
      { href: "/disclosure", label: "Affiliate disclosure" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-rule bg-paper-deep">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-[0.95rem] text-muted">{site.tagline}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="wide text-[0.72rem] font-bold text-muted">{group.title}</h2>
                <ul className="mt-3 space-y-2 text-[0.95rem]">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {site.networkSites.length > 0 ? (
          <div className="mt-10 text-[0.9rem] text-muted">
            <span className="font-semibold text-ink">From the same publisher: </span>
            {site.networkSites.map((s, i) => (
              <span key={s.url}>
                {i > 0 ? " · " : ""}
                <a href={s.url} className="underline">
                  {s.name}
                </a>
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-10 space-y-3 border-t border-rule pt-6 text-[0.85rem] leading-relaxed text-muted">
          <p>
            <strong className="font-semibold text-ink">Risk statement.</strong> {site.name} is a simulator for education.
            Nothing here is investment advice. Trading leveraged currency products carries a high risk of losing money,
            and{" "}
            <Link href="/guides/how-many-forex-traders-lose-money" className="underline">
              most retail accounts lose
            </Link>
            . Results in a simulation say nothing about results with real money.
          </p>
          <p>
            <strong className="font-semibold text-ink">Data.</strong> Exchange rates: European Central Bank, euro foreign
            exchange reference rates. Rates for pairs without the euro are calculated by {site.name} from two reference
            rates. Reference rates are published for information and are not prices anyone could trade at.{" "}
            <Link href="/methodology" className="underline">
              How the Player works
            </Link>
            .
          </p>
          <p>
            © {site.name}. An independent publication. <a href="/llms.txt" className="underline">llms.txt</a> ·{" "}
            <a href="/feed.xml" className="underline">RSS</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
