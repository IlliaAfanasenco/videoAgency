"use client";
import { useState } from "react";
import type { Messages } from "@/messages/de";
import { contactHref } from "@/lib/contact-link";
import type { Locale } from "@/lib/i18n";
import {
  formatPriceParts,
  itemName,
  type Price,
  type PricingCategory,
} from "@/data/services-pricing";

type Labels = Messages["pricing"];

const startPrice = (c: PricingCategory): Price => {
  const amounts = c.items.flatMap((i) =>
    i.price.kind === "from" ? [i.price] : [],
  );
  if (!amounts.length) return { kind: "request" };
  return amounts.reduce((a, b) => (b.amount < a.amount ? b : a));
};

/**
 * Compact price list: one row per service ("Ab 490 €"). The packages of a service appear only after it is
 * selected. Prices are the existing client prices; services without confirmed prices show "Auf Anfrage".
 */
export function PricingExplorer({
  categories,
  locale,
  labels,
}: {
  categories: PricingCategory[];
  locale: Locale;
  labels: Labels;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const L = { from: labels.from, month: labels.month, onRequest: labels.onRequest };
  const text = (p: Price) => {
    const x = formatPriceParts(p, locale, L);
    return [x.prefix, x.main, x.suffix].filter(Boolean).join(" ");
  };
  return (
    <ul className="divide-y divide-white/12 border-y border-white/12">
      {categories.map((c) => {
        const on = open === c.id;
        const priced = c.items.filter((i) => i.price.kind !== "request" || c.items.length === 1);
        return (
          <li key={c.id} id={c.anchor}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`${c.anchor}-panel`}
              onClick={() => setOpen(on ? null : c.id)}
              className="group flex min-h-16 w-full items-baseline gap-4 py-5 text-left sm:gap-6"
            >
              <span className="w-8 shrink-0 text-xs tabular-nums tracking-[.12em] text-gold sm:text-sm">
                {c.number}
              </span>
              <span className="min-w-0 flex-1 text-[clamp(1.3rem,2.4vw,2.2rem)] font-light leading-tight tracking-[-.03em]">
                {c.title[locale]}
              </span>
              <span className="shrink-0 text-sm text-white/70 sm:text-base">
                {text(startPrice(c))}
              </span>
              <span
                aria-hidden="true"
                className={`shrink-0 text-lg leading-none text-gold transition-transform duration-300 ${on ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>
            {on && (
              <div id={`${c.anchor}-panel`} className="pb-8 sm:pl-14">
                {c.note && (
                  <p className="mb-5 max-w-xl border-l border-gold/70 pl-4 text-sm leading-7 text-white/80">
                    {c.note[locale]}
                  </p>
                )}
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {priced.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between border border-white/10 bg-white/[.02] p-5"
                    >
                      <p className="text-lg font-light leading-tight tracking-[-.02em]">
                        {itemName(item, locale)}
                      </p>
                      <div className="mt-6">
                        <p className="text-2xl font-light tracking-[-.03em]">
                          {item.price.kind === "request" ? "" : text(item.price)}
                        </p>
                        <a
                          href={contactHref(locale, item.id)}
                          className="mt-3 inline-flex min-h-11 items-center gap-3 text-[11px] uppercase tracking-[.16em] text-white/85 transition hover:text-white"
                        >
                          {labels.request}
                          <span aria-hidden="true" className="text-lg leading-none text-gold">
                            →
                          </span>
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
