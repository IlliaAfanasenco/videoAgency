import type { Metadata } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { getMessages } from "@/lib/i18n";
import { isLocale, locales } from "@/lib/locales";
import { pageMetadata } from "@/lib/seo";
import "../globals.css";
const geist = localFont({
  src: [
    {
      path: "../../public/fonts/geist-light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/geist-regular.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  display: "swap",
  // Let CSS request the weights used on this route. Keep the hero poster ahead of both fonts.
  preload: false,
  // Own fallback faces (globals.css): the generated one is 6 % too wide and re-wrapped the hero headline.
  adjustFontFallback: false,
  fallback: ["Geist Swap", "Geist Fallback"],
  variable: "--font-geist-sans",
  // These files hold only a few Greek glyphs, and "ω" is mapped to the "Ω" shape.
  // Skip the Greek blocks so all Greek text comes from the fallback font.
  declarations: [
    { prop: "unicode-range", value: "U+0000-036F, U+0400-1EFF, U+2000-10FFFF" },
  ],
});
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata({ locale });
}
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <html lang={locale} className={geist.variable} suppressHydrationWarning>
      <body>
        <a
          href="#main-content"
          className="fixed left-5 top-4 z-50 -translate-y-24 bg-white px-5 py-3 text-black focus:translate-y-0"
        >
          {t.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
