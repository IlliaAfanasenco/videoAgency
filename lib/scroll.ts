import type Lenis from "lenis";

/**
 * Single owner of programmatic page scrolling. Motion registers its Lenis instance here;
 * without Lenis (reduced motion) the native scroll is used. Nothing else should call
 * scrollTo/scrollIntoView for page navigation.
 */
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Height to keep clear under the sticky header: the same value the native hash jump would use. */
const headerOffset = () =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** Absolute scroll position that puts `el` just below the sticky header, given the CURRENT layout. */
export const targetScrollTop = (el: Element) =>
  // #top is the pinned hero: its box moves while pinned, and "top" simply means the top of the page.
  el.id === "top"
    ? 0
    : Math.max(
        0,
        el.getBoundingClientRect().top + window.scrollY - headerOffset(),
      );

export function scrollToY(y: number, immediate: boolean) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const instant = immediate || reduced;
  if (lenis) {
    // Lenis caches the scroll limit; pin-spacers change the document height after it measured,
    // so a stale limit would clamp the target. Re-measure first.
    lenis.resize();
    lenis.scrollTo(y, { immediate: instant, force: true });
  } else window.scrollTo({ top: y, behavior: instant ? "auto" : "smooth" });
}
