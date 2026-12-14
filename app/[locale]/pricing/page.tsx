import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { contactHref } from "@/lib/contact-link";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { getPricingRows } from "@/lib/pricing-view";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PricingExplorer } from "@/components/pricing/PricingExplorer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    path: "/pricing",
    title: t.pricing.meta,
    description: t.pricing.intro,
  });
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  const p = t.pricing;
  return (
    <PageShell locale={locale} path="/pricing">
      <main id="main-content" tabIndex={-1} className="overflow-x-clip">
        <section className="container-x pb-8 pt-(--page-top) lg:pb-12">
          <SectionLabel>{p.label}</SectionLabel>
          <h1 className="text-[clamp(2.2rem,5vw,5rem)] font-light leading-[1.05] tracking-[-.05em]">
            {p.title}
          </h1>
          <p className="mt-8 max-w-xl text-base leading-8 text-white/65">
            {p.intro}
          </p>
          <p className="mt-3 max-w-xl text-base leading-8 text-white/65">
            {p.intro2}
          </p>
        </section>

        <div className="container-x pb-14 lg:pb-20">
          <PricingExplorer
            rows={getPricingRows(locale, p)}
            requestLabel={p.request}
          />
        </div>

        <section className="border-t border-white/10 py-14 text-center lg:py-20">
          <div data-reveal className="container-x">
            <div>
              <Button
                href={contactHref(locale)}
                className="border-white bg-white text-black hover:bg-white/80 hover:text-black"
              >
                {p.closingCta}
              </Button>
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
