import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { getProjects } from "@/data/projects";
import { PageShell } from "@/components/layout/PageShell";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { DroneCertifications } from "@/components/sections/DroneCertifications";
import { PortfolioBrowser } from "@/components/ui/PortfolioBrowser";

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
    path: "/portfolio",
    title: t.portfolio.title,
    description: t.portfolio.intro,
  });
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <PageShell locale={locale} path="/portfolio">
      <main
        id="main-content"
        tabIndex={-1}
        className="container-x pb-16 pt-(--page-top) lg:pb-24"
      >
        <div className="mb-12 lg:mb-16">
          <SectionLabel>{t.portfolio.label}</SectionLabel>
          <Heading as="h1" className="text-[clamp(2.4rem,5vw,5rem)]">
            {t.portfolio.title}
          </Heading>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/60">
            {t.portfolio.intro}
          </p>
          <p className="mt-2 max-w-xl text-sm leading-7 text-white/60">
            {t.portfolio.intro2}
          </p>
        </div>
        <PortfolioBrowser
          projects={getProjects(locale)}
          labels={{
            filters: t.portfolio.filters,
            filterGroup: t.work.gallery.filters,
            empty: t.work.gallery.emptyFiltered,
            card: t.work.gallery,
          }}
          aerialIntro={<DroneCertifications t={t} />}
        />
      </main>
    </PageShell>
  );
}
