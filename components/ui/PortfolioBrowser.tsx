"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Messages } from "@/messages/de";
import {
  isPortfolioFilter,
  portfolioFilters,
  type PortfolioFilter,
  type Project,
} from "@/data/projects";
import { DroneCertifications } from "@/components/sections/DroneCertifications";
import { ProjectCard } from "@/components/ui/ProjectCard";

type Active = "all" | PortfolioFilter[];

/**
 * Portfolio with one filter row (client order). Projects may belong to several categories. No page reload:
 * the filter is client state, mirrored to ?filter= (comma separated) so the services section can deep-link,
 * e.g. /portfolio?filter=events,weddings.
 */
export function PortfolioBrowser({
  projects,
  locale,
  t,
}: {
  projects: Project[];
  locale: Locale;
  t: Messages;
}) {
  const labels = t.portfolio.filters;
  const [active, setActive] = useState<Active>("all");

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("filter");
    const wanted = (raw ?? "").split(",").filter(isPortfolioFilter);
    if (!wanted.length) return;
    // Deferred one frame: the URL is an external system, so state is set from a callback.
    const raf = requestAnimationFrame(() => setActive(wanted));
    return () => cancelAnimationFrame(raf);
  }, []);

  const choose = (next: Active) => {
    setActive(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", next.join(","));
    window.history.replaceState(null, "", url);
  };

  const visible =
    active === "all"
      ? projects
      : projects.filter((p) => p.categories.some((c) => active.includes(c)));
  const has = (id: PortfolioFilter) => projects.some((p) => p.categories.includes(id));
  const pill = (on: boolean, dim: boolean) =>
    `min-h-11 shrink-0 rounded-full border px-5 text-xs transition ${on ? "border-white bg-white text-black" : "border-white/25 text-white/70 hover:border-white/60"} ${dim ? "opacity-50" : ""}`;

  return (
    <div>
      <div
        role="group"
        aria-label={t.work.gallery.filters}
        className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none]"
      >
        <button
          type="button"
          aria-pressed={active === "all"}
          onClick={() => choose("all")}
          className={pill(active === "all", false)}
        >
          {labels.all}
        </button>
        {portfolioFilters.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={active !== "all" && active.includes(id)}
            onClick={() => choose([id])}
            className={pill(active !== "all" && active.includes(id), !has(id))}
          >
            {labels[id]}
          </button>
        ))}
      </div>
      {active !== "all" && active.length === 1 && active[0] === "aerial" && (
        <DroneCertifications t={t} />
      )}
      {visible.length === 0 ? (
        <p className="border border-white/10 px-6 py-10 text-sm text-white/55">
          {t.work.gallery.emptyFiltered}
        </p>
      ) : (
        <ul className="columns-1 gap-x-5 sm:columns-2 lg:gap-x-8 xl:columns-3">
          {visible.map((p) => (
            <li key={p.id} className="mb-10 break-inside-avoid lg:mb-12">
              <ProjectCard project={p} locale={locale} t={t} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
