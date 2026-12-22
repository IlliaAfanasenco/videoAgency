import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/lib/locales";
import { launch } from "@/lib/seo";
import { getCases } from "@/data/cases";

// Only indexable pages, and only when the site may be indexed at all (same rule as robots.ts).
// Case studies appear once published.
export default function sitemap(): MetadataRoute.Sitemap {
  const { origin, indexable } = launch;
  if (!origin || !indexable) return [];
  return [
    "",
    "/about",
    "/impressum",
    "/datenschutz",
    "/portfolio",
    "/pricing",
    ...getCases().map((c) => `/work/${c.slug}`),
  ].flatMap((path) =>
    locales.map((locale) => ({
      url: `${origin}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries([
          ...locales.map((l) => [l, `${origin}/${l}${path}`]),
          ["x-default", `${origin}/${defaultLocale}${path}`],
        ]),
      },
    })),
  );
}
