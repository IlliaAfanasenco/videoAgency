import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { isLocale, getMessages } from "@/lib/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Motion } from "@/components/animation/Motion";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { BtsVideo } from "@/components/about/BtsVideo";
import { aboutClips, type AboutClipId } from "@/data/about-media";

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
    description: t.about.slogan,
  });
}

type Caption = { tag: string; title: string; text: string };

/** Gold tag + title + line under a clip. */
function Cap({
  n,
  c,
  className = "",
}: {
  n: number;
  c: Caption;
  className?: string;
}) {
  return (
    <figcaption className={`mt-4 ${className}`}>
      <p className="flex items-center gap-3 text-[10px] tracking-[.22em] text-gold">
        <span className="tabular-nums">{String(n).padStart(2, "0")}</span>
        <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
        {c.tag}
      </p>
      <p className="mt-2 text-lg font-light tracking-[-.02em] text-white">
        {c.title}
      </p>
      <p className="mt-1 max-w-xs text-sm leading-6 text-white/55">{c.text}</p>
    </figcaption>
  );
}

/** A clip frame: reveals, settles (scale-in) and clips the video. `frame` sets the geometry. */
function Frame({
  id,
  n,
  frame,
}: {
  id: AboutClipId;
  n: number;
  frame: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-[#0b0b0b] ${frame}`}>
      <div data-scale-in className="absolute inset-0">
        <BtsVideo clip={aboutClips[id]} index={n} />
      </div>
      <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
    </div>
  );
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  const p = t.about.page;
  const { hero, behind, craft, philosophy, perspective, closing } = p;
  const behindIds: AboutClipId[] = ["tall", "sideTop", "sideBottom"];
  return (
    <Motion>
      <Header t={t} locale={locale} path="/about" />
      <div id="top" />
      <main id="main-content" tabIndex={-1} className="overflow-x-clip">
        {/* 1 — Cinematic BTS hero */}
        <section>
          <div className="container-x pt-(--page-top)">
            <div data-reveal>
              <SectionLabel>{hero.label}</SectionLabel>
              <h1 className="whitespace-pre-line text-[clamp(2.5rem,6.6vw,6.8rem)] font-light leading-[1.02] tracking-[-.055em]">
                {hero.title}
              </h1>
              <p className="mt-5 text-base font-light text-white/70 lg:text-xl">
                {hero.sub}
              </p>
            </div>
          </div>
          <div className="relative mt-8 lg:mt-12">
            <Frame
              id="hero"
              n={1}
              frame="aspect-[4/5] max-h-[85svh] w-full sm:aspect-[16/9] lg:aspect-[21/9]"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent" />
            <div className="container-x absolute inset-x-0 bottom-5 flex items-end justify-between gap-6 lg:bottom-8">
              <p className="max-w-xs text-xs tracking-[.04em] text-white/80 sm:text-sm">
                {hero.caption}
              </p>
              <a
                href="#behind"
                className="group flex shrink-0 items-center gap-3 text-[10px] uppercase tracking-[.22em] text-white/70 hover:text-white"
              >
                {hero.scroll}
                <span
                  aria-hidden="true"
                  className="relative block h-10 w-px overflow-hidden bg-white/25"
                >
                  <span className="absolute inset-x-0 top-0 h-1/2 bg-gold motion-safe:animate-[scroll-cue_2s_ease-in-out_infinite]" />
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 2 — Behind the scenes: asymmetric editorial grid (desktop), swipe gallery (mobile) */}
        <section id="behind" className="py-(--section-y)">
          <div className="container-x">
            <div data-reveal className="mb-8 lg:mb-(--section-head-gap)">
              <SectionLabel>{behind.label}</SectionLabel>
              <h2 className="whitespace-pre-line text-[clamp(2rem,4.6vw,4.6rem)] font-light leading-[1.05] tracking-[-.045em]">
                {behind.title}
              </h2>
            </div>

            <div className="hidden gap-x-10 lg:grid lg:grid-cols-12">
              <figure data-reveal className="col-span-5">
                <Frame id="tall" n={2} frame="aspect-[3/4]" />
                <Cap n={1} c={behind.clips[0]} />
              </figure>
              <div className="col-span-6 col-start-7 flex flex-col gap-14 pt-24">
                <figure data-reveal>
                  <Frame id="sideTop" n={3} frame="aspect-[4/3]" />
                  <Cap n={2} c={behind.clips[1]} />
                </figure>
                <figure data-reveal className="w-[68%] self-end">
                  <Frame id="sideBottom" n={4} frame="aspect-square" />
                  <Cap n={3} c={behind.clips[2]} />
                </figure>
              </div>
            </div>
          </div>

          <ul
            aria-label={behind.label}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-1 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 lg:hidden [&::-webkit-scrollbar]:hidden"
          >
            {behindIds.map((id, i) => (
              <li key={id} className="w-[78%] shrink-0 snap-start sm:w-[52%]">
                <figure>
                  <Frame id={id} n={i + 2} frame="aspect-[4/5]" />
                  <Cap n={i + 1} c={behind.clips[i]} />
                </figure>
              </li>
            ))}
          </ul>
        </section>

        {/* 3 — Philosophy: large typography */}
        <section className="container-x py-(--section-y)">
          <div data-reveal>
            <SectionLabel>{philosophy.label}</SectionLabel>
            <h2 className="text-[clamp(2.6rem,8.4vw,8.6rem)] font-light leading-[.98] tracking-[-.055em]">
              {philosophy.title}
            </h2>
          </div>
          <div
            data-reveal
            className="mt-8 grid gap-4 lg:mt-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-16"
          >
            <p className="max-w-xl text-[clamp(1.2rem,2vw,1.9rem)] font-light leading-[1.3] tracking-[-.02em] text-white/90">
              {philosophy.text[0]}
            </p>
            <p className="max-w-xl text-[clamp(1.2rem,2vw,1.9rem)] font-light leading-[1.3] tracking-[-.02em] text-white/45">
              {philosophy.text[1]}
            </p>
          </div>
          <ol
            aria-label={perspective.title}
            className="mt-12 grid border-t border-white/12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-5"
          >
            {perspective.items.map((item, i) => (
              <li
                key={item.title}
                data-reveal
                className="border-b border-white/12 py-6 sm:pr-6 lg:border-b-0 lg:py-8"
              >
                <span className="text-[10px] tabular-nums tracking-[.22em] text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-light leading-tight tracking-[-.02em]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/50">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4 — The Craft */}
        <section className="py-(--section-y)">
          <div className="container-x">
            <div data-reveal className="mb-8 lg:mb-(--section-head-gap)">
              <SectionLabel>{craft.label}</SectionLabel>
              <h2 className="text-[clamp(2rem,4.6vw,4.6rem)] font-light leading-[1.05] tracking-[-.045em]">
                {craft.title}
              </h2>
            </div>
            <div className="space-y-14 lg:space-y-24">
              {(["craftA", "craftB"] as const).map((id, i) => (
                <div
                  key={id}
                  className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10"
                >
                  <div
                    data-reveal
                    className={
                      i === 0
                        ? "lg:col-span-8"
                        : "lg:order-2 lg:col-span-7 lg:col-start-6"
                    }
                  >
                    <Frame
                      id={id}
                      n={5 + i}
                      frame="aspect-[4/3] sm:aspect-[16/10]"
                    />
                  </div>
                  <div
                    data-reveal
                    className={
                      i === 0
                        ? "lg:col-span-4"
                        : "lg:order-1 lg:col-span-5 lg:col-start-1"
                    }
                  >
                    <p className="flex items-center gap-3 text-[10px] tracking-[.22em] text-gold">
                      <span className="tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-8 bg-gold/60"
                      />
                      {craft.clips[i].tag}
                    </p>
                    <p className="mt-3 text-[clamp(3.2rem,8.5vw,8.5rem)] font-light leading-[.95] tracking-[-.06em]">
                      {craft.clips[i].title}
                    </p>
                    <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
                      {craft.clips[i].text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5 — Closing film */}
        <section className="relative isolate overflow-hidden border-t border-white/10">
          <div className="absolute inset-0 -z-10">
            <div data-scale-in className="absolute inset-0">
              <BtsVideo clip={aboutClips.closing} index={7} />
            </div>
          </div>
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/45 to-black/60" />
          <div
            data-reveal
            className="container-x flex min-h-[70svh] flex-col justify-end py-16 lg:py-24"
          >
            <p className="flex items-center gap-3 text-[10px] tracking-[.22em] text-gold">
              <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
              {closing.label}
            </p>
            <p className="mt-5 max-w-5xl text-[clamp(2.4rem,6.4vw,6.6rem)] font-light leading-[1.02] tracking-[-.05em]">
              {closing.title}
            </p>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">
              {closing.caption}
            </p>
            <div className="mt-8">
              <Button
                href={`/${locale}#contact`}
                className="border-white bg-white text-black hover:bg-white/80 hover:text-black"
              >
                {closing.action}
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer t={t} locale={locale} />
    </Motion>
  );
}
