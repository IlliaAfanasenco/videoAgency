"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Mobile/tablet: native CSS scroll-snap rail (no autoplay, no library, vertical page scroll untouched)
 * with a "01 / 05" counter and a thin progress thumb. Focus is shown by dimming the other cards
 * (a data-dim attribute written straight to the DOM; no re-render while scrolling).
 * From lg up it is a plain vertical stack. Children must be <li> elements.
 */
export function CaseSlider({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState({ active: 0, count: 0 });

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

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div>
      <ul
        ref={rail}
        aria-label={label}
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-1 [scrollbar-width:none] motion-safe:scroll-smooth sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:block lg:snap-none lg:space-y-24 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {state.count > 1 && (
        <div className="mt-4 flex items-center gap-4 lg:hidden">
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
      )}
    </div>
  );
}
