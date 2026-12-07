import Script from "next/script";
import { site } from "@/site.config";
import { AdPush } from "./AdPush";

export type AdSlotName = "below-report" | "guide-mid" | "guide-end" | "page-end";

/**
 * A display ad position. Renders nothing at all until both the publisher ID and this
 * position's unit ID are set in site.config.ts. The container reserves its height so
 * the page does not jump when the ad arrives.
 */
export function AdSlot({ name }: { name: AdSlotName }) {
  const client = site.monetization.adsenseClient;
  const slot = site.monetization.adSlots[name];
  if (!client || !slot) return null;
  return (
    <aside aria-label="Advertisement" data-ad-slot-name={name} className="my-10">
      <p className="wide mb-1 text-center text-[0.65rem] text-muted">Advertisement</p>
      <div className="min-h-[280px] overflow-hidden rounded-md bg-paper-deep">
        <ins
          className="adsbygoogle block"
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
        <AdPush />
      </div>
    </aside>
  );
}

/** Loads the ad script once, from the root layout, only when a publisher ID is set. */
export function AdScript() {
  const client = site.monetization.adsenseClient;
  if (!client) return null;
  return (
    <Script
      id="adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`}
    />
  );
}
