"use client";
import { useEffect, useRef } from "react";
import { manageVideo } from "@/lib/video-manager";
import { settleHero } from "@/lib/preload";

// Desktop: the existing HQ-Lite encode (CRF 20, ~7.7 Mbit/s) and its matching poster.
// Mobile: the existing mobile encode, unchanged.
const DESKTOP = {
  src: "/videos/hero-loop-desktop-hq-lite.mp4",
  poster: "/videos/hero-loop-desktop-hq-poster.jpg",
};
const MOBILE = {
  src: "/videos/hero-loop-mobile.mp4?v=2",
  poster: "/videos/hero-loop-mobile-poster.jpg",
};

/**
 * Fullscreen showreel. The browser picks exactly one <source> via `media` (the other file is never
 * requested) and starts downloading it while the HTML is still parsing, before hydration. The poster
 * <picture> sits behind the video and stays as the fallback; the video only fades in once its first frame
 * has really been presented (requestVideoFrameCallback, else the `playing` event), so there is never a
 * black or half-drawn frame. `settleHero()` tells the preloader when there is nothing more to wait for.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handle = manageVideo(v, { eager: true });

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      performance.mark("f9:hero-settled");
      settleHero();
    };

    if (reduced.matches) {
      // Poster only: no decoding of a 20 MB loop for someone who asked for less motion.
      settle();
    } else {
      // First presented frame. Chrome/Safari decode and paint frame 0 on `loadeddata` even while autoplay
      // still waits for more buffer, so that is the earliest honest "first frame" signal: wait two rAFs so it is
      // really on screen. rVFC (where supported) and `playing` are the other routes to the same moment.
      const frameShown = () => {
        v.dataset.shown = "1";
        performance.mark("f9:hero-first-frame");
        settle();
      };
      const onData = () =>
        requestAnimationFrame(() => requestAnimationFrame(frameShown));
      if (v.readyState >= 2) onData();
      else v.addEventListener("loadeddata", onData, { once: true });
      if (typeof v.requestVideoFrameCallback === "function")
        v.requestVideoFrameCallback(frameShown);
      else v.addEventListener("playing", frameShown, { once: true });
      v.addEventListener("error", settle, { once: true });
      v.play().catch(() => {
        // Autoplay refused (low-power mode, data saver): keep the poster, retry on the first gesture.
        settle();
        const retry = () => {
          if (!reduced.matches) v.play().catch(() => {});
        };
        window.addEventListener("pointerdown", retry, { once: true });
        window.addEventListener("touchstart", retry, { once: true });
      });
    }
    return () => handle.destroy();
  }, []);

  return (
    <div data-hero-video className="absolute inset-0">
      <picture>
        <source media="(max-width: 767px)" srcSet={MOBILE.poster} />
        <img
          data-hero-poster
          src={DESKTOP.poster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src={MOBILE.src} media="(max-width: 767px)" type="video/mp4" />
        <source src={DESKTOP.src} type="video/mp4" />
      </video>
    </div>
  );
}
