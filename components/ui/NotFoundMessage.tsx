"use client";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { defaultLocale, isLocale, type Localized } from "@/lib/locales";

/** 404 in the site's look. The only wording is the existing "back to home" label. */
export function NotFoundMessage({ labels }: { labels: Localized<string> }) {
  const params = useParams<{ locale?: string }>();
  const locale =
    params.locale && isLocale(params.locale) ? params.locale : defaultLocale;
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="container-x flex min-h-svh flex-col items-start justify-center gap-10"
    >
      <h1 className="text-[clamp(4rem,12vw,9rem)] font-light leading-none tracking-[-.055em]">
        404
      </h1>
      <Button href={`/${locale}`}>{labels[locale]}</Button>
    </main>
  );
}
