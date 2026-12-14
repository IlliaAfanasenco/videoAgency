import { notFound } from "next/navigation";

// Rendered per request and never cached, so made-up URLs cannot fill the page cache.
export const dynamic = "force-dynamic";

/** Unknown address below a language: shows app/[locale]/not-found.tsx instead of the bare default page. */
export default function UnknownPage() {
  notFound();
}
