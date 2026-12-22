import { siteOrigin } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getMessages } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { PageShell } from "@/components/layout/PageShell";
import { DroneFollow } from "@/components/animation/DroneFollow";
import { Preloader, PreloaderBoot } from "@/components/ui/Preloader";
import { Hero } from "@/components/sections/Hero";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { WhyFrameSection } from "@/components/sections/WhyFrameSection";
import { FloatingCta } from "@/components/ui/FloatingCta";
import { ContactSection } from "@/components/sections/ContactSection";
// Only the four languages: any other first segment is a 404 without being rendered (and cached) on demand.
export const dynamicParams = false;

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <PageShell locale={locale}>
      {siteOrigin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": siteOrigin + "/#organization",
                  name: "FRAME NO. 9",
                  url: siteOrigin,
                },
                {
                  "@type": "WebSite",
                  "@id": siteOrigin + "/#website",
                  name: "FRAME NO. 9",
                  url: siteOrigin,
                  publisher: { "@id": siteOrigin + "/#organization" },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PreloaderBoot />
      <Preloader label={t.preloader} />
      <main id="main-content" tabIndex={-1}>
        <Hero t={t} />
        <ServicesSection t={t} locale={locale} />
        <CertificationsSection t={t} />
        <SelectedWorkSection t={t} locale={locale} />
        <AboutSection t={t} locale={locale} />
        <ProcessSection t={t} />
        <WhyFrameSection t={t} />
        <ContactSection t={t} locale={locale} />
      </main>
      <DroneFollow />
      <FloatingCta label={t.floatingCta} />
    </PageShell>
  );
}
