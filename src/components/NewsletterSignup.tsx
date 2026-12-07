import { site } from "@/site.config";

/**
 * An email signup that posts straight to the provider's form address. Renders nothing
 * until `newsletterFormUrl` is set in site.config.ts. The site stores no addresses itself.
 */
export function NewsletterSignup() {
  const action = site.monetization.newsletterFormUrl;
  if (!action) return null;
  return (
    <section aria-labelledby="newsletter-title" className="my-12 rounded-xl border border-rule bg-paper-deep p-6">
      <h2 id="newsletter-title" className="display text-xl font-bold">
        New scenarios and guides, by email
      </h2>
      <p className="mt-1 text-[0.95rem] text-muted">Occasional, and only about this site. Unsubscribe from any message.</p>
      <form action={action} method="post" target="_blank" className="mt-4 flex max-w-md flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          spellCheck={false}
          placeholder="you@example.com…"
          className="field font-sans"
        />
        <button type="submit" className="rounded-md bg-ink px-4 py-2 font-semibold text-paper hover:bg-ink/85">
          Subscribe
        </button>
      </form>
    </section>
  );
}
