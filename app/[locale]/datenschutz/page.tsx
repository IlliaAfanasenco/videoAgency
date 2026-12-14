import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { PageShell } from "@/components/layout/PageShell";
import { LegalPage } from "@/components/sections/LegalPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata({
    locale,
    path: "/datenschutz",
    title: getMessages(locale).legal.datenschutz.title,
    noindex: true,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <PageShell locale={locale} path="/datenschutz">
      <LegalPage t={t} locale={locale} doc={t.legal.datenschutz} />
    </PageShell>
  );
}
