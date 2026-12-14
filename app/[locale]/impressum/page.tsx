import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { isLocale } from "@/lib/locales";
import { PageShell } from "@/components/layout/PageShell";
import { ImpressumPage } from "@/components/sections/ImpressumPage";
import { impressum } from "@/data/impressum";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata({
    locale,
    path: "/impressum",
    title: impressum.title,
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
  return (
    <PageShell locale={locale} path="/impressum">
      <ImpressumPage locale={locale} />
    </PageShell>
  );
}
