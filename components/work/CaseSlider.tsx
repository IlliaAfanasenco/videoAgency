"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Mobile/tablet: native CSS scroll-snap rail (no autoplay, no library, vertical page scroll untouched)
 * with a "01 / 05" counter and a thin progress thumb. Focus is shown by dimming the other cards
 * (a data-dim attribute written straight to the DOM; no re-render while scrolling).
 * From md up it becomes a masonry (2 columns from md, 3 from lg): every card keeps its own height and sits
 * directly under the previous card of its column. Children must be <li> elements.
 */
export function CaseSlider({
  children,
  label,
  prevLabel,
  nextLabel,
  className,
}: {
  children: React.ReactNode;
  label: string;
  prevLabel: string;
  nextLabel: string;
  /** Grid classes from md up; the masonry needs `md:grid md:[grid-auto-rows:1px]` and its column counts. */
  className: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState({ active: 0, count: 0 });
  const activeRef = useRef(0);
  const hinted = useRef(false);

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const n = items.length;
    const max = el.scrollWidth - el.clientWidth;
    const progress =
      max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0;
    if (thumb.current) {
      thumb.current.style.width = `${100 / Math.max(n, 1)}%`;
      thumb.current.style.transform = `translateX(${progress * (n - 1) * 100}%)`;
    }
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    items.forEach((li, i) => {
      const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - center);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (max > 0 && el.scrollLeft >= max - 2) best = n - 1;
    else if (el.scrollLeft <= 2) best = 0;
    items.forEach((li, i) => {
      if (i === best) li.removeAttribute("data-dim");
      else li.setAttribute("data-dim", "");
    });
    if (best !== activeRef.current) {
      activeRef.current = best;
      // A new project is in focus: pause whatever was playing in the others (position is kept).
      items.forEach((li, i) => {
        if (i !== best) li.querySelectorAll("video").forEach((v) => v.pause());
      });
    }
    setState((s) =>
      s.active === best && s.count === n ? s : { active: best, count: n },
    );
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure]);

  // Masonry from md up: the grid has 1px rows; each card gets an explicit column and row span equal to its own
  // height (+ row gap), placed in the currently shortest column. Heights are fixed by the card's aspect ratio,
  // so starting or stopping a video never moves anything; re-measured on resize / font load.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const GAP = 48;
    const mq3 = window.matchMedia("(min-width: 1024px)");
    const mq2 = window.matchMedia("(min-width: 768px)");
    const items = () => Array.from(el.children) as HTMLElement[];
    const layout = () => {
      const cols = mq3.matches ? 3 : mq2.matches ? 2 : 0;
      for (const li of items()) {
        li.style.gridColumn = "";
        li.style.gridRow = "";
      }
      el.style.marginBottom = "";
      if (!cols) return;
      // All reads before all writes: a card's height depends on the column width only, not on its place.
      const cards = items().map((li) => ({
        li,
        h:
          Math.ceil(li.firstElementChild?.getBoundingClientRect().height ?? 0) +
          GAP,
      }));
      const heights = new Array<number>(cols).fill(0);
      for (const { li, h } of cards) {
        const c = heights.indexOf(Math.min(...heights));
        li.style.gridColumn = String(c + 1);
        li.style.gridRow = `${heights[c] + 1} / span ${h}`;
        heights[c] += h;
      }
      el.style.marginBottom = `-${GAP}px`;
    };
    layout();
    // layout() sets the rail's own height. Run inside the observer callback, that resizes an observed
    // element during delivery ("ResizeObserver loop completed with undelivered notifications"), so it runs
    // in the next frame; and the rail's height alone, being its result, is no reason to run it again.
    let width = el.getBoundingClientRect().width;
    let frame = 0;
    const ro = new ResizeObserver((entries) => {
      const rail = entries.find((e) => e.target === el);
      const cardChanged = entries.some((e) => e.target !== el);
      const railWidth = rail?.borderBoxSize?.[0]?.inlineSize ?? width;
      if (!cardChanged && railWidth === width) return;
      width = railWidth;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    });
    ro.observe(el);
    items().forEach(
      (li) => li.firstElementChild && ro.observe(li.firstElementChild),
    );
    mq3.addEventListener("change", layout);
    mq2.addEventListener("change", layout);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mq3.removeEventListener("change", layout);
      mq2.removeEventListener("change", layout);
    };
  }, []);

  const go = useCallback((to: number) => {
    const el = rail.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const li = items[Math.max(0, Math.min(items.length - 1, to))];
    if (!li) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, []);

  // One-time swipe hint: when the rail is first mostly on screen, the cards nudge sideways and settle back.
  // Uses a transform (not scroll), so snapping and the page's own scrolling are never involved.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 767px)");
    let touched = false;
    let timer = 0;
    const stop = () => {
      touched = true;
    };
    el.addEventListener("pointerdown", stop, { passive: true });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hinted.current) return;
        hinted.current = true;
        io.disconnect();
        if (
          !mq.matches ||
          touched ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          el.scrollLeft > 4
        )
          return;
        timer = window.setTimeout(() => {
          if (touched || el.scrollLeft > 4) return;
          Array.from(el.children).forEach((li) =>
            li.firstElementChild?.animate(
              [
                { transform: "translateX(0)" },
                { transform: "translateX(-36px)", offset: 0.4 },
                { transform: "translateX(0)" },
              ],
              { duration: 1100, easing: "cubic-bezier(.45,0,.2,1)" },
            ),
          );
        }, 500);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      el.removeEventListener("pointerdown", stop);
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");
  const arrow =
    "flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/60 text-base text-gold transition active:bg-gold active:text-black disabled:pointer-events-none disabled:opacity-25";

  return (
    <div>
      <ul
        ref={rail}
        aria-label={label}
        className={`relative -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[8%] [scrollbar-width:none] max-md:h-[clamp(21rem,calc(100svh-var(--header-h)-10rem),42rem)] max-md:[-webkit-overflow-scrolling:touch] sm:-mx-8 md:mx-0 md:snap-none md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden ${className}`}
      >
        {children}
      </ul>
      {state.count > 1 && (
        <div className="mt-4 flex items-center gap-3 md:hidden">
          <button
            type="button"
            aria-label={prevLabel}
            disabled={state.active === 0}
            onClick={() => go(state.active - 1)}
            className={arrow}
          >
            ←
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <p
              className="text-xs tabular-nums tracking-[.16em] text-white/80"
              aria-live="polite"
            >
              <span className="text-gold">{pad(state.active + 1)}</span>
              <span className="text-white/40"> / {pad(state.count)}</span>
            </p>
            <span
              aria-hidden="true"
              className="relative h-px flex-1 overflow-hidden bg-white/15"
            >
              <span
                ref={thumb}
                className="absolute inset-y-0 left-0 bg-gold motion-safe:transition-transform motion-safe:duration-150"
                style={{ width: `${100 / state.count}%` }}
              />
            </span>
          </div>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={state.active === state.count - 1}
            onClick={() => go(state.active + 1)}
            className={arrow}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
