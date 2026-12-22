import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/locales";
import { PageShell } from "@/components/layout/PageShell";
import { ImpressumPage } from "@/components/sections/ImpressumPage";
import { getMessages } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const doc = getMessages(locale).legal.impressum;
  return pageMetadata({
    locale,
    path: "/impressum",
    title: doc.title,
    description: doc.sections.join(" · "),
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <PageShell locale={locale} path="/impressum">
      <ImpressumPage locale={locale} />
    </PageShell>
  );
}
