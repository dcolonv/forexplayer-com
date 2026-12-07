import Link from "next/link";
import { site } from "@/site.config";
import { Wordmark } from "./Wordmark";

const plain = "block rounded-md px-2 py-1.5 text-ink/80 hover:bg-paper-deep hover:text-ink sm:px-2.5 sm:py-2 lg:py-1.5";
const accent =
  "inline-block rounded-full border border-amber-deep bg-amber/15 px-3 py-1 font-semibold text-amber-ink hover:bg-amber/35 hover:text-ink sm:py-1.5";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-x-8 gap-y-1 px-4 pb-2 pt-3 sm:px-6 sm:pb-1 lg:flex-row lg:items-center lg:justify-between lg:py-3">
        <Link href="/" aria-label={`${site.name} home`} className="self-start rounded-sm py-1">
          <Wordmark />
        </Link>
        {/* Seven links. On a phone: two rows of three, then the accent link on its own row.
            One row from 640px; beside the wordmark from 1024px, where all seven fit. */}
        <nav aria-label="Main" className="-mx-2 sm:-mx-2.5 lg:mx-0">
          <ul className="grid grid-cols-3 text-[0.9rem] font-medium sm:flex sm:items-center sm:gap-1 sm:whitespace-nowrap sm:text-[0.95rem]">
            {site.nav.map((item) => (
              <li key={item.href} className={item.accent ? "col-span-3 px-2 pt-1 sm:col-auto sm:px-0 sm:pl-1.5 sm:pt-0" : undefined}>
                <Link href={item.href} className={item.accent ? accent : plain}>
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
