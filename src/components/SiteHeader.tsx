import Link from "next/link";
import { site } from "@/site.config";
import { Wordmark } from "./Wordmark";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-x-8 gap-y-1 px-4 pb-1 pt-3 sm:px-6 md:flex-row md:items-center md:justify-between md:py-3">
        <Link href="/" aria-label={`${site.name} home`} className="self-start rounded-sm py-1">
          <Wordmark />
        </Link>
        {/* Six links: two rows of three on a phone, one row from 640px, beside the wordmark from 768px. */}
        <nav aria-label="Main" className="-mx-2 sm:-mx-2.5 md:mx-0">
          <ul className="grid grid-cols-3 text-[0.9rem] font-medium sm:flex sm:gap-1 sm:whitespace-nowrap sm:text-[0.95rem]">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-2 py-1.5 text-ink/80 hover:bg-paper-deep hover:text-ink sm:px-2.5 sm:py-2 md:py-1.5"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
