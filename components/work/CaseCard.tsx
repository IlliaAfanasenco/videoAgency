import Image from "next/image";
import Link from "next/link";
import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/i18n";
import { formatPrice, type PublishedCase } from "@/data/cases";
import { getService } from "@/data/services";

/** One case as an editorial row: media on one side, commercial facts on the other (alternates on desktop). */
export function CaseCard({
  item,
  index,
  locale,
  t,
}: {
  item: PublishedCase;
  index: number;
  locale: Locale;
  t: Messages;
}) {
  const c = t.work.cases;
  const href = `/${locale}/work/${item.slug}`;
  const flip = index % 2 === 1;
  return (
    <article
      data-reveal
      data-mock-case={item.mock ? "" : undefined}
      className="group relative grid h-full gap-4 border border-white/8 bg-white/[.02] pb-3 lg:grid-cols-12 lg:items-stretch lg:gap-10 lg:border-white/10 lg:bg-white/[.03] lg:pb-0 lg:shadow-[0_30px_60px_-30px_rgba(0,0,0,.85),0_2px_0_0_rgba(255,255,255,.04)_inset] lg:transition-[transform,border-color,box-shadow] lg:duration-500 lg:hover:-translate-y-1 lg:hover:border-white/20 lg:hover:shadow-[0_40px_80px_-30px_rgba(0,0,0,.95)]"
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block aspect-[16/10] max-h-[clamp(11rem,34svh,22rem)] w-full overflow-hidden bg-[#111] lg:col-span-7 lg:aspect-auto lg:max-h-none lg:min-h-[420px] ${flip ? "lg:order-2" : ""}`}
      >
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          style={{ objectPosition: item.focus }}
          className="object-cover brightness-[.78] transition duration-[900ms] ease-out motion-safe:group-hover:scale-[1.04] group-hover:brightness-95"
        />
        <span className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/30" />
        <span className="absolute left-4 top-4 text-[10px] tracking-[.2em] text-white/80 sm:left-6 sm:top-6">
          CASE {String(index + 1).padStart(2, "0")}
        </span>
        <span className="absolute right-4 top-4 flex items-center gap-2 text-[10px] tracking-[.2em] text-white/70 sm:right-6 sm:top-6">
          <span className="size-1.5 rounded-full bg-gold" />
          {item.mock ? c.sample : c.framePreview}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-3 flex size-10 lg:size-12 items-center justify-center rounded-full border border-white/40 bg-black/30 text-sm backdrop-blur-sm transition group-hover:bg-white group-hover:text-black sm:bottom-6 sm:left-6"
        >
          ▶
        </span>
      </Link>
      <div
        className={`flex flex-col justify-center px-4 sm:px-5 lg:col-span-5 lg:py-10 ${flip ? "lg:order-1 lg:pl-10 lg:pr-0" : "lg:pl-0 lg:pr-10"}`}
      >
        <p className="text-[10px] uppercase tracking-[.2em] text-gold">
          {item.services.map((id) => getService(id).short).join(" · ")}
        </p>
        <h3 className="mt-2 text-[clamp(1.4rem,5.6vw,1.9rem)] lg:mt-4 lg:text-[clamp(1.8rem,3vw,2.9rem)] font-light leading-[1.05] tracking-[-.04em]">
          <Link
            href={href}
            className="after:absolute after:inset-0 lg:after:hidden"
          >
            {item.title}
          </Link>
        </h3>
        {item.summary && (
          <p className="mt-2 line-clamp-2 max-w-md text-[13px] leading-5 text-white/65 sm:text-sm sm:leading-6 lg:mt-4 lg:line-clamp-none lg:leading-7">
            {item.summary[locale]}
          </p>
        )}
        {(item.deliverables || item.priceFrom !== undefined) && (
          <dl className="mt-7 hidden gap-5 border-t border-white/12 pt-6 sm:grid-cols-[1fr_auto] sm:items-end lg:grid">
            {item.deliverables && (
              <div>
                <dt className="text-[10px] uppercase tracking-[.2em] text-white/45">
                  {c.deliverables}
                </dt>
                <dd className="mt-2 text-sm leading-6 text-white/80">
                  {item.deliverables[locale].join(", ")}
                </dd>
              </div>
            )}
            {item.priceFrom !== undefined && (
              <div className="sm:text-right">
                <dt className="sr-only">{t.work.cases.detail.investment}</dt>
                <dd className="text-xl font-light tracking-[-.02em] sm:text-2xl">
                  <span className="mr-2 text-xs text-white/50">{c.from}</span>
                  {formatPrice(item.priceFrom, locale)}
                </dd>
              </div>
            )}
          </dl>
        )}
        <div className="mt-1 flex items-center justify-between gap-4 lg:mt-0 lg:block">
          <Link
            href={href}
            aria-label={`${c.viewCase}: ${item.title}`}
            className="inline-flex lg:mt-7 min-h-11 items-center gap-4 self-start text-[11px] uppercase tracking-[.16em] text-white/90 transition hover:text-white"
          >
            {c.viewCase}
            <span
              aria-hidden="true"
              className="text-lg leading-none transition-transform duration-300 group-hover:translate-x-1.5"
            >
              →
            </span>
          </Link>
          {item.priceFrom !== undefined && (
            <span className="text-base font-light tracking-[-.02em] lg:hidden">
              <span className="mr-1.5 text-xs text-white/50">{c.from}</span>
              {formatPrice(item.priceFrom, locale)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
