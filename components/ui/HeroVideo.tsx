"use client";
import { useEffect, useRef } from "react";
import { onFirstFrame } from "@/lib/hero-playback";
import { manageVideo, releaseMediaQueries } from "@/lib/video-manager";
import { settleHero } from "@/lib/preload";

// Desktop: encoded from hero-loop-desktop-hq.mp4 (x264 slow, CRF 25, ~5 Mbit/s, 12.8 MB instead of the
// 19.8 MB HQ-Lite file; SSIM against the HQ source 0.981 vs 0.984), with the poster of the same footage.
// Mobile: the existing mobile encode, unchanged. A changed file always gets a new name (long caching).
const DESKTOP = {
  src: "/videos/hero-loop-desktop-1080p-crf25.mp4",
  poster: "/videos/hero-loop-desktop-hq-poster.webp",
};
const MOBILE = {
  src: "/videos/hero-loop-mobile.mp4?v=2",
  poster: "/videos/hero-loop-mobile-poster-optimized.jpg",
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

    const events = new AbortController();
    const once = { once: true, signal: events.signal };
    let cancelFirstFrame = () => {};

    if (reduced.matches) {
      settleHero(); // poster only: no <source> matches, so no film is requested either
      // Setting switched off later: let the browser choose a <source> again.
      reduced.addEventListener("change", () => v.load(), once);
    } else {
      cancelFirstFrame = onFirstFrame(v, () => {
        v.dataset.shown = "1";
        settleHero();
      });
      v.play().catch(() => {
        // Unmounting pauses the film, which rejects too: not a reason to release the preloader.
        if (events.signal.aborted) return;
        // Autoplay refused (low-power mode, data saver) or no playable file: keep the poster, retry on
        // the first gesture.
        settleHero();
        const retry = () => {
          if (!reduced.matches) v.play().catch(() => {});
        };
        window.addEventListener("pointerdown", retry, once);
        window.addEventListener("touchstart", retry, once);
      });
    }
    const root = v.parentElement;
    return () => {
      events.abort();
      cancelFirstFrame();
      handle.destroy();
      releaseMediaQueries(root);
    };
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
          decoding="sync"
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
        {/* No match with reduced motion: the browser then downloads no film at all. */}
        <source
          src={MOBILE.src}
          media="(max-width: 767px) and (prefers-reduced-motion: no-preference)"
          type="video/mp4"
        />
        <source
          src={DESKTOP.src}
          media="(prefers-reduced-motion: no-preference)"
          type="video/mp4"
        />
      </video>
    </div>
  );
}
