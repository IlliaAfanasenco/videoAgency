import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";
import { isLocale, locales } from "@/lib/locales";
import { getCase, getCases } from "@/data/cases";
import { PageShell } from "@/components/layout/PageShell";
import { CaseDetail } from "@/components/work/CaseDetail";

type Params = Promise<{ locale: string; slug: string }>;

// Anything not listed below is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getCases().map((c) => ({ locale, slug: c.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = getCase(slug);
  if (!isLocale(locale) || !item) notFound();
  return pageMetadata({
    locale,
    path: `/work/${slug}`,
    title: item.title,
    description: item.summary?.[locale],
  });
}

export default async function CasePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const item = getCase(slug);
  if (!isLocale(locale) || !item) notFound();
  const t = getMessages(locale);
  const all = getCases();
  const next = all[(all.findIndex((c) => c.slug === slug) + 1) % all.length];
  return (
    <PageShell locale={locale} path={`/work/${slug}`}>
      <CaseDetail
        item={item}
        next={next.slug === slug ? undefined : next}
        locale={locale}
        t={t}
      />
    </PageShell>
  );
}
