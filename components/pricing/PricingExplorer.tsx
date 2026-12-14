"use client";
import { useState } from "react";
import type { PricingRow } from "@/lib/pricing-view";

/**
 * Compact price list: one row per service ("Ab 490 €"). The packages of a service appear only after it is
 * selected. Prices are the existing client prices; services without confirmed prices show "Auf Anfrage".
 */
export function PricingExplorer({
  rows,
  requestLabel,
}: {
  rows: PricingRow[];
  requestLabel: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-white/12 border-y border-white/12">
      {rows.map((c) => {
        const on = open === c.id;
        return (
          <li key={c.id} id={c.anchor}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={on ? `${c.anchor}-panel` : undefined}
              onClick={() => setOpen(on ? null : c.id)}
              className="group flex min-h-16 w-full items-baseline gap-4 py-5 text-left sm:gap-6"
            >
              <span className="w-8 shrink-0 text-xs tabular-nums tracking-[.12em] text-gold sm:text-sm">
                {c.number}
              </span>
              <span className="min-w-0 flex-1 text-[clamp(1.3rem,2.4vw,2.2rem)] font-light leading-tight tracking-[-.03em]">
                {c.title}
              </span>
              <span className="shrink-0 text-sm text-white/70 sm:text-base">
                {c.startPrice}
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
                    {c.note}
                  </p>
                )}
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {c.packages.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between border border-white/10 bg-white/[.02] p-5"
                    >
                      <p className="text-lg font-light leading-tight tracking-[-.02em]">
                        {item.name}
                      </p>
                      <div className="mt-6">
                        <p className="text-2xl font-light tracking-[-.03em]">
                          {item.price}
                        </p>
                        <a
                          href={item.href}
                          className="mt-3 inline-flex min-h-11 items-center gap-3 text-[11px] uppercase tracking-[.16em] text-white/85 transition hover:text-white"
                        >
                          {requestLabel}
                          <span
                            aria-hidden="true"
                            className="text-lg leading-none text-gold"
                          >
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
