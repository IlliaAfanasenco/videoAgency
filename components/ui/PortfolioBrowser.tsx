"use client";
import { useEffect, useState } from "react";
import type { ProjectView } from "@/data/projects";
import {
  isPortfolioFilter,
  portfolioFilters,
  type PortfolioFilter,
} from "@/data/portfolio-filters";
import { ProjectCard, type CardLabels } from "@/components/ui/ProjectCard";

type Active = "all" | PortfolioFilter[];

/**
 * Portfolio with one filter row (client order). Projects may belong to several categories. No page reload:
 * the filter is client state, mirrored to ?filter= (comma separated) so the services section can deep-link,
 * e.g. /portfolio?filter=events,weddings.
 */
export function PortfolioBrowser({
  projects,
  labels,
  aerialIntro,
}: {
  projects: ProjectView[];
  labels: {
    filters: Record<"all" | PortfolioFilter, string>;
    filterGroup: string;
    empty: string;
    card: CardLabels;
  };
  /** Shown above the projects while exactly the aerial filter is on. */
  aerialIntro: React.ReactNode;
}) {
  const [active, setActive] = useState<Active>("all");

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("filter");
    const wanted = (raw ?? "").split(",").filter(isPortfolioFilter);
    if (!wanted.length) return;
    // Deferred to a task: the URL is an external system, so state is set from a callback. Not
    // requestAnimationFrame: WebKit may hold that back for seconds while the page loads.
    const timer = setTimeout(() => setActive(wanted));
    return () => clearTimeout(timer);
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
  const has = (id: PortfolioFilter) =>
    projects.some((p) => p.categories.includes(id));
  const pill = (on: boolean, dim: boolean) =>
    `min-h-11 shrink-0 rounded-full border px-5 text-xs transition ${on ? "border-white bg-white text-black" : "border-white/25 text-white/70 hover:border-white/60"} ${dim ? "opacity-50" : ""}`;

  return (
    <div>
      <div
        role="group"
        aria-label={labels.filterGroup}
        className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none]"
      >
        <button
          type="button"
          aria-pressed={active === "all"}
          onClick={() => choose("all")}
          className={pill(active === "all", false)}
        >
          {labels.filters.all}
        </button>
        {portfolioFilters.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={active !== "all" && active.includes(id)}
            onClick={() => choose([id])}
            className={pill(active !== "all" && active.includes(id), !has(id))}
          >
            {labels.filters[id]}
          </button>
        ))}
      </div>
      {active !== "all" &&
        active.length === 1 &&
        active[0] === "aerial" &&
        aerialIntro}
      {visible.length === 0 ? (
        <p className="border border-white/10 px-6 py-10 text-sm text-white/55">
          {labels.empty}
        </p>
      ) : (
        <ul className="columns-1 gap-x-5 sm:columns-2 lg:gap-x-8 xl:columns-3">
          {visible.map((p) => (
            <li key={p.id} className="mb-10 break-inside-avoid lg:mb-12">
              <ProjectCard project={p} labels={labels.card} heading="h2" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
