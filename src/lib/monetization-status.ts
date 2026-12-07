// What is switched on in site.config.ts, for the pages that have to say so truthfully:
// the disclosure, the privacy policy, About and Advertise read these and never a fixed text.

import { affiliates, type Affiliate } from "@/data/affiliates";
import { site } from "@/site.config";

export const adsOn = Boolean(site.monetization.adsenseClient);
export const newsletterOn = Boolean(site.monetization.newsletterFormUrl);
export const sponsor = site.monetization.sponsor;

export const affiliatePrograms: (Affiliate & { active: boolean })[] = Object.values(affiliates).map((entry) => ({
  ...entry,
  active: Boolean(site.monetization.affiliateLinks[entry.program]),
}));

export const activeAffiliates = affiliatePrograms.filter((program) => program.active);
