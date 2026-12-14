import { notFound, redirect } from "next/navigation";
import { isLocale, locales } from "@/lib/locales";
import { getServiceBySlug, portfolioHref, services } from "@/data/services";

type Params = Promise<{ locale: string; slug: string }>;

// Anything not listed below is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    services.map((s) => ({ locale, slug: s.slug })),
  );
}

/** Legacy service detail URLs now lead to the portfolio, filtered for that service. */
export default async function ServicePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const service = getServiceBySlug(slug);
  if (!isLocale(locale) || !service) notFound();
  redirect(portfolioHref(service, locale));
}
