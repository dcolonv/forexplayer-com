"use client";

import { useEffect } from "react";

/** Asks the ad script to fill the unit rendered just before this component. */
export function AdPush() {
  useEffect(() => {
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      // An ad that fails to load must never break the page.
    }
  }, []);
  return null;
}
