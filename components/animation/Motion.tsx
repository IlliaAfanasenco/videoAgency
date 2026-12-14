"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { heroFlight } from "@/components/animation/hero-flight";
import { heroIntro, scrollReveals } from "@/components/animation/reveals";
import { showcase } from "@/components/animation/showcase";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { initAnchorNav } from "@/lib/anchor-nav";

const MOTION = "(prefers-reduced-motion: no-preference)";
const DESKTOP_MOTION = `(min-width: 1024px) and ${MOTION}`;

/** Smooth scrolling through Lenis, driven by the GSAP ticker so both always agree on the position. */
function smoothScroll() {
  // Anchors are handled by lib/anchor-nav (one scroll owner), not by Lenis.
  const lenis = new Lenis({ duration: 1.15 });
  setLenis(lenis);
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  return () => {
    setLenis(null);
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

/**
 * Owner of every page-wide animation. All of them sit in one gsap.matchMedia: a breakpoint change, a
 * change of the reduced-motion setting or an unmount reverts them. With reduced motion nothing runs; the
 * markup on its own is already the finished state.
 */
export function Motion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add(MOTION, () => {
      const stopScroll = smoothScroll();
      const cancelIntro = heroIntro(root);
      scrollReveals();
      return () => {
        cancelIntro();
        stopScroll();
      };
    });
    // Mobile and tablet have no pinned hero and no drone, by design.
    mm.add(DESKTOP_MOTION, () => heroFlight(root));
    mm.add(DESKTOP_MOTION, () => showcase(root));
    // Late-loading media (fonts, posters, video metadata) shifts the layout after the pins were measured:
    // recalculate every ScrollTrigger once the page has fully loaded.
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") refresh();
    else window.addEventListener("load", refresh, { once: true });
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);
  // Declared after the effect above so Lenis and every ScrollTrigger pin already exist when it runs.
  useEffect(() => initAnchorNav(), []);
  return <div ref={ref}>{children}</div>;
}
