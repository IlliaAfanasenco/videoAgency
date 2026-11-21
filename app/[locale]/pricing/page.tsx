import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { contactHref } from "@/lib/contact-link";
import { pageMetadata } from "@/lib/seo";
import { isLocale, getMessages } from "@/lib/i18n";
import { getPricingCategories } from "@/data/services-pricing";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Motion } from "@/components/animation/Motion";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PricingCategorySection } from "@/components/pricing/PricingCategory";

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
  const categories = getPricingCategories();
  return (
    <Motion>
      <Header t={t} locale={locale} path="/pricing" />
      <div id="top" />
      <main id="main-content" tabIndex={-1} className="overflow-x-clip">
        <section className="container-x pb-8 pt-(--page-top) lg:pb-12">
          <SectionLabel>{p.label}</SectionLabel>
          {/* One line in every language: the font size is derived from the container's own width (cqw),
              capped at the previous desktop size. */}
          <div className="@container">
            <h1 className="whitespace-nowrap text-[min(6.8rem,11cqw)] font-light leading-[1.02] tracking-[-.055em]">
              {p.title}
            </h1>
          </div>
          <p className="mt-8 max-w-xl text-base leading-8 text-white/65">
            {p.intro}
          </p>
          <p className="mt-4 max-w-xl text-xs leading-6 text-white/45">
            {p.note}
          </p>
        </section>

        <div className="container-x grid gap-10 pb-14 lg:grid-cols-[220px_1fr] lg:gap-16 lg:pb-20">
          <nav
            aria-label={p.categories}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <p className="mb-4 text-[10px] uppercase tracking-[.2em] text-white/40">
              {p.categories}
            </p>
            <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
              {categories.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.anchor}`}
                    className="group flex min-h-11 items-baseline gap-3 border-b border-white/10 py-3 text-sm text-white/60 transition hover:text-white"
                  >
                    <span className="text-xs tabular-nums text-gold">
                      {c.number}
                    </span>
                    <span>{c.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="min-w-0 space-y-14 lg:space-y-20">
            {categories.map((c) => (
              <PricingCategorySection
                key={c.id}
                category={c}
                locale={locale}
                labels={p}
              />
            ))}
          </div>
        </div>

        <section className="border-t border-white/10 py-14 text-center lg:py-20">
          <div data-reveal className="container-x">
            <p className="text-[clamp(1.8rem,4.4vw,4rem)] font-light leading-[1.08] tracking-[-.045em]">
              {p.closingTitle}
            </p>
            <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/60">
              {p.closingText}
            </p>
            <div className="mt-9">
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
      <Footer t={t} locale={locale} />
    </Motion>
  );
}
