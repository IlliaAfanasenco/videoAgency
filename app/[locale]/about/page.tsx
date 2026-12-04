import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { isLocale, getMessages } from "@/lib/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Motion } from "@/components/animation/Motion";
import { Button } from "@/components/ui/Button";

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
    path: "/about",
    title: t.about.page.meta,
    description: t.about.text[0],
  });
}

/**
 * About: one editorial spread. Copy is the client-approved text (messages `about.title / text / phrase`,
 * shared with the home page); the only extra string is the contact button (`about.page.cta.action`).
 * Image: a frame from a real agency project (Windmills), not a team photo.
 * Desktop: image left, copy right, vertically centred as one block. Mobile: title, image, copy, button.
 */
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  const a = t.about;
  return (
    <Motion>
      <Header t={t} locale={locale} path="/about" />
      <div id="top" />
      <main id="main-content" tabIndex={-1} className="overflow-x-clip">
        <section className="container-x pb-12 pt-(--page-top) lg:pb-20">
          <div className="grid gap-x-16 gap-y-7 lg:grid-cols-12 lg:[grid-template-rows:1fr_auto_auto_1fr] lg:gap-y-0">
            <div
              data-reveal
              className="relative lg:col-span-5 lg:row-span-4 lg:row-start-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0b0b0b] sm:aspect-[16/10] lg:aspect-[4/5]">
                <div data-scale-in className="absolute inset-0">
                  <Image
                    src="/portfolio/covers/p-windmills.webp"
                    alt=""
                    fill
                    priority
                    quality={90}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    className="object-cover object-[50%_62%] brightness-[.9] lg:object-[50%_50%]"
                  />
                </div>
                <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
                <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-3 hidden size-24 border-b border-r border-gold/70 lg:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-3 -top-3 hidden size-24 border-l border-t border-gold/70 lg:block"
              />
            </div>

            <div
              data-reveal
              className="max-lg:order-first lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:pb-8"
            >
              <p className="mb-5 flex items-center gap-4 text-xs uppercase tracking-[.18em] text-gold lg:mb-7">
                <span aria-hidden="true" className="h-px w-10 bg-gold/60 sm:w-16" />
                {a.label}
              </p>
              <h1 className="text-[clamp(2.5rem,5.2vw,5.2rem)] font-light leading-[1.02] tracking-[-.055em] [text-wrap:balance]">
                {a.title}
              </h1>
            </div>

            <div
              data-reveal
              className="lg:col-span-6 lg:col-start-7 lg:row-start-3"
            >
              <div className="max-w-xl space-y-5 text-[15px] leading-[1.75] text-white/70 sm:text-base lg:text-[17px]">
                <p className="text-white/85">{a.text[0]}</p>
                <p>{a.text[1]}</p>
                <p className="border-l border-gold/70 pl-4 text-white">
                  {a.phrase}
                </p>
              </div>
              <div className="mt-8 lg:mt-10">
                <Button
                  href={`/${locale}#contact`}
                  className="border-white bg-white px-8 text-black hover:bg-white/80 hover:text-black max-sm:w-full"
                >
                  {a.page.cta.action}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer t={t} locale={locale} />
    </Motion>
  );
}
