import type { Messages } from "@/messages/de";
import { contactHref } from "@/lib/contact-link";
import type { Locale } from "@/lib/i18n";
import {
  formatPriceParts,
  type PricingCategory,
  type PricingItem,
} from "@/data/services-pricing";

type Labels = Messages["pricing"];

function PricingCard({
  item,
  locale,
  labels,
}: {
  item: PricingItem;
  locale: Locale;
  labels: Labels;
}) {
  const price = formatPriceParts(item.price, locale, {
    from: labels.from,
    month: labels.month,
    onRequest: labels.onRequest,
  });
  return (
    <li className="group flex flex-col border border-white/10 bg-white/[.02] p-6 transition duration-500 hover:border-white/25 hover:bg-white/[.045] sm:p-7">
      <h3 className="text-xl font-light leading-tight tracking-[-.02em] sm:text-2xl">
        {item.name}
      </h3>
      <p className="mt-3 text-sm leading-7 text-white/60">
        {item.description[locale]}
      </p>
      <div className="mt-auto pt-8">
        <p className="flex flex-wrap items-baseline gap-x-2 border-t border-white/12 pt-5">
          {price.prefix && (
            <span className="text-xs tracking-[.06em] text-gold">
              {price.prefix}
            </span>
          )}
          <span
            className={`font-light tracking-[-.03em] text-white ${item.price.kind === "from" ? "text-3xl" : "text-xl"}`}
          >
            {price.main}
          </span>
          {price.suffix && (
            <span className="text-xs text-white/50">{price.suffix}</span>
          )}
        </p>
        <a
          href={contactHref(locale, item.id)}
          className="mt-4 inline-flex min-h-11 items-center gap-3 text-[11px] uppercase tracking-[.16em] text-white/85 transition hover:text-white"
        >
          {labels.request}
          <span
            aria-hidden="true"
            className="text-lg leading-none transition-transform duration-300 group-hover:translate-x-1.5"
          >
            →
          </span>
        </a>
      </div>
    </li>
  );
}

export function PricingCategorySection({
  category,
  locale,
  labels,
}: {
  category: PricingCategory;
  locale: Locale;
  labels: Labels;
}) {
  return (
    <section id={category.anchor} aria-labelledby={`${category.anchor}-title`}>
      <header className="mb-8 border-t border-white/15 pt-6 lg:mb-10">
        <div className="flex items-baseline gap-4">
          <span className="text-sm tabular-nums tracking-[.12em] text-gold">
            {category.number}
          </span>
          <h2
            id={`${category.anchor}-title`}
            className="text-[clamp(1.7rem,3vw,2.8rem)] font-light leading-[1.08] tracking-[-.04em]"
          >
            {category.title}
          </h2>
        </div>
        {category.note && (
          <p className="mt-5 max-w-xl border-l border-gold/70 pl-4 text-sm leading-7 text-white/80">
            {category.note[locale]}
          </p>
        )}
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {category.items.map((item) => (
          <PricingCard
            key={item.id}
            item={item}
            locale={locale}
            labels={labels}
          />
        ))}
      </ul>
    </section>
  );
}
