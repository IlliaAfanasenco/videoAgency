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

/** Resolve a CSS length that may use var()/clamp() (e.g. --anchor-gap) in the context of `el`. */
const resolveLength = (el: Element, value: string) => {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;height:${value}`;
  el.appendChild(probe);
  const px = probe.getBoundingClientRect().height;
  probe.remove();
  return px;
};

/**
 * Absolute scroll position for an in-page anchor, computed from the CURRENT layout (pin-spacers included).
 * The anchor lands on the START OF THE SECTION'S CONTENT (its border-box top + its own padding-top), not on
 * its outer edge, and that point is placed `--anchor-gap` below the real bottom of the fixed header:
 *   - the section label always sits the same small distance under the header, whatever the section padding is;
 *   - the section's top padding (and anything above it) slides under the header instead of showing the tail
 *     of the previous section.
 * This is the single source of the offset: no scroll-margin on sections, no per-link offsets.
 * `--anchor-gap` can be overridden per section (the pinned Process panel sets it to 0 because the pin itself
 * starts right below the header).
 */
export const targetScrollTop = (el: Element) => {
  // #top is the pinned hero: its box moves while pinned, and "top" simply means the top of the page.
  if (el.id === "top") return 0;
  const header = document.querySelector("header");
  const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
  const paddingTop = parseFloat(getComputedStyle(el).paddingTop) || 0;
  const gap = resolveLength(el, "var(--anchor-gap, 0px)");
  return Math.max(
    0,
    el.getBoundingClientRect().top +
      window.scrollY +
      paddingTop -
      headerBottom -
      gap,
  );
};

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
