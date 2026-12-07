import Link from "next/link";
import { site } from "@/site.config";
import { Wordmark } from "./Wordmark";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-x-8 gap-y-1 px-4 pt-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-3">
        <Link href="/" aria-label={`${site.name} home`} className="self-start rounded-sm py-1">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-1 whitespace-nowrap text-[0.95rem] font-medium">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-2.5 py-2.5 text-ink/80 hover:bg-paper-deep hover:text-ink sm:py-1.5"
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
