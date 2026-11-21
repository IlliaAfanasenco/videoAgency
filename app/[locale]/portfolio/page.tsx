import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { isLocale, getMessages } from "@/lib/i18n";
import { getProjects } from "@/data/projects";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Motion } from "@/components/animation/Motion";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { getCases } from "@/data/cases";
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
  const projects = getProjects();
  return (
    <Motion>
      <Header t={t} locale={locale} path="/portfolio" />
      {/* Zero-height anchor: keeps the header solid and gives the footer's "back to top" a target. */}
      <div id="top" />
      <main
        id="main-content"
        tabIndex={-1}
        className="container-x pb-16 pt-(--page-top) lg:pb-24"
      >
        <div className="mb-12 lg:mb-16">
          <SectionLabel>{t.portfolio.label}</SectionLabel>
          <Heading className="text-[clamp(2.4rem,5vw,5rem)]">
            {t.portfolio.title}
          </Heading>
          <p className="mt-6 max-w-lg text-sm leading-7 text-white/60">
            {t.portfolio.intro}
          </p>
        </div>
        <PortfolioBrowser
          cases={getCases()}
          projects={projects}
          locale={locale}
          labels={t.work.gallery}
          sampleLabel={t.work.cases.sample}
        />
      </main>
      <Footer t={t} locale={locale} />
    </Motion>
  );
}
