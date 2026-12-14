import { gsap } from "@/lib/gsap";
import { onReveal, preloaderActive } from "@/lib/preload";

// Both functions run inside the gsap.matchMedia scope of Motion, which reverts whatever they create.

/** Entrance of the home hero. Returns a function that drops the pending start. */
export function heroIntro(root: HTMLElement): () => void {
  if (!root.querySelector("[data-hero-video]")) return () => {};
  // Hero intro: built paused so the first frame under the preloader is already in its "from" state,
  // then played the moment the preloader starts dissolving (immediately when none is shown).
  const intro = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" },
  });
  intro
    .from(
      "[data-hero-video]",
      { scale: 1.06, duration: 2.2, ease: "power2.out" },
      0,
    )
    .from("[data-eyebrow]", { opacity: 0, y: 12, duration: 0.8 }, 0)
    .from(
      "[data-title-line]",
      { yPercent: 110, duration: 1.3, stagger: 0.13 },
      0.15,
    )
    .from(
      "[data-hero-copy]",
      { opacity: 0, y: 18, duration: 1, stagger: 0.15 },
      0.7,
    );
  if (preloaderActive()) return onReveal(() => intro.play());
  intro.play();
  return () => {};
}

/** Scroll-triggered entrances, driven by data attributes in the markup. */
export function scrollReveals() {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
    gsap.from(el, {
      y: 35,
      opacity: 0,
      duration: 1.1,
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    }),
  );
  gsap.utils.toArray<HTMLElement>("[data-section-label]").forEach((el) => {
    const num = el.querySelector("[data-sl-num]");
    const line = el.querySelector("[data-sl-line]");
    const text = el.querySelector("[data-sl-text]");
    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
    if (num) tl.from(num, { opacity: 0, y: 8, duration: 0.5 });
    if (line) tl.from(line, { scaleX: 0, duration: 0.6 }, num ? 0.12 : 0);
    if (text) tl.from(text, { opacity: 0, x: -10, duration: 0.6 }, 0.25);
  });
  // Gentle "settle" zoom for media frames (About page): scale from 1.12 to 1 as they enter.
  gsap.utils.toArray<HTMLElement>("[data-scale-in]").forEach((el) =>
    gsap.from(el, {
      scale: 1.12,
      duration: 1.8,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    }),
  );
}
