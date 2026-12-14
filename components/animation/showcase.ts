import { gsap } from "@/lib/gsap";

/**
 * About showcase, desktop only: the frame opens from ~80% to full width (clip-path, scrubbed to scroll,
 * no pin, no extra scroll distance); the phrase fades in at the end. Mobile and reduced motion: static.
 * Runs inside the gsap.matchMedia scope of Motion, which reverts everything created here.
 */
export function showcase(root: HTMLElement) {
  if (!root.querySelector("[data-showcase]")) return;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "[data-showcase]",
      start: "top 85%",
      end: "top 8%",
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(
    "[data-showcase-frame]",
    { clipPath: "inset(10% 10% 10% 10% round 28px)" },
    { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1 },
    0,
  )
    .fromTo(
      "[data-showcase-video]",
      { scale: 1.12 },
      { scale: 1, duration: 1 },
      0,
    )
    .fromTo(
      "[data-showcase-phrase]",
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
      0.7,
    );
}
