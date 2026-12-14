import { takeLocaleScroll } from "@/lib/locale-scroll";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToY, targetScrollTop } from "@/lib/scroll";

/**
 * In-page anchor navigation (#contact, #projects, ...) for pages with pinned GSAP sections.
 *
 * Why this exists: the hero and Process pins insert pin-spacers (thousands of px) AFTER hydration.
 * The browser's own hash jump / scroll restoration happens before that, so it lands at a pixel
 * offset that later points into a different section (e.g. the end of Process). Here we
 *  1. take over every same-page hash click (one scroll mechanism, no native + Lenis double scroll),
 *  2. on load with a hash, refresh ScrollTrigger first and then align to the element,
 *  3. keep re-aligning on every ScrollTrigger refresh / layout resize until the user interacts
 *     (wheel, touch, key, pointer), so late layout shifts cannot move the target away.
 */
export function initAnchorNav(): () => void {
  const resolve = (hash: string) => {
    if (hash.length < 2) return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null;
    }
  };
  const align = (el: Element) => scrollToY(targetScrollTop(el), true);

  let release: (() => void) | null = null;
  const lock = (realign: () => void) => {
    release?.();
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(realign);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    ScrollTrigger.addEventListener("refresh", schedule);
    schedule();
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    const stop = () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      ScrollTrigger.removeEventListener("refresh", schedule);
      inputs.forEach((n) => window.removeEventListener(n, stop));
      if (release === stop) release = null;
    };
    inputs.forEach((n) =>
      window.addEventListener(n, stop, { passive: true, once: true }),
    );
    release = stop;
    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((r) =>
            window.addEventListener("load", () => r(), { once: true }),
          );
    Promise.all([document.fonts?.ready, loaded]).then(() => {
      if (release !== stop) return; // user already took over
      ScrollTrigger.refresh();
      schedule();
      // Not released here: ScrollTrigger runs its own refresh after "load", which can still move
      // the target. The lock ends on the first user input (or the next navigation).
    });
  };

  const previousRestoration = history.scrollRestoration;
  const restored = takeLocaleScroll();
  const initial = resolve(location.hash);
  const position = restored ?? (initial && (() => targetScrollTop(initial)));
  if (position) {
    history.scrollRestoration = "manual";
    ScrollTrigger.refresh();
    const realign = () => scrollToY(position(), true);
    realign();
    lock(realign);
  }

  const go = (el: HTMLElement, url: URL) => {
    const run = (immediate: boolean) => {
      release?.();
      if (location.hash !== url.hash)
        history.pushState(
          history.state,
          "",
          url.pathname + url.search + url.hash,
        );
      scrollToY(targetScrollTop(el), immediate);
      // Contact: move keyboard/screen-reader focus into the form (no scroll, no visible ring).
      if (el.id === "contact")
        document.getElementById("contact-form")?.focus({ preventScroll: true });
      // "Skip to content" and the like: taking over the click also took away the browser's focus move.
      else if (el.tabIndex === -1 && el.hasAttribute("tabindex"))
        el.focus({ preventScroll: true });
    };
    // The mobile menu is a modal <dialog> that locks body scroll: scroll once it has closed. The menu covered
    // the page, so jump there: in WebKit (iPhone-sized, Playwright) a smooth Lenis scroll started as the
    // dialog closes stopped for good part-way through the pinned sections.
    const menu = document.getElementById(
      "mobile-menu",
    ) as HTMLDialogElement | null;
    if (menu?.open)
      menu.addEventListener("close", () => run(true), { once: true });
    else run(false);
  };

  const onClick = (e: MouseEvent) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>(
      "a[href]",
    );
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download"))
      return;
    const url = new URL(a.href, location.href);
    if (
      url.origin !== location.origin ||
      url.pathname !== location.pathname ||
      url.search !== location.search ||
      !url.hash
    )
      return;
    const el = resolve(url.hash);
    if (!el) return;
    e.preventDefault();
    go(el, url);
  };
  // Back / Forward between hashes: the browser has already jumped; correct it against the real layout.
  const onHashChange = () => {
    const el = resolve(location.hash);
    if (el) {
      release?.();
      align(el);
    }
  };
  document.addEventListener("click", onClick, true);
  window.addEventListener("hashchange", onHashChange);
  return () => {
    document.removeEventListener("click", onClick, true);
    window.removeEventListener("hashchange", onHashChange);
    release?.();
    history.scrollRestoration = previousRestoration;
  };
}
