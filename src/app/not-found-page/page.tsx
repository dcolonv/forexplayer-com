import { notFound } from "next/navigation";

// Unknown slugs under /guides, /scenarios and /pairs are rewritten here by next.config.ts,
// so that they answer with a real 404 status on the first request as well as later ones.
export default function NotFoundPage() {
  notFound();
}
