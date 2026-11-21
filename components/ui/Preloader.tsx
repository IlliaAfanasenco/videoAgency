"use client";
import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { heroReady, markRevealed } from "@/lib/preload";

const CAP_MS = 5000; // hard limit from page start: the site is never blocked longer than this
const MIN_MS = 1300; // lets the logo animation breathe; not a loading timer
const FADE_MS = 950;

/**
 * Boot script: runs while the HTML is parsed (before first paint of the overlay). Decides whether this is a
 * first visit that deserves the preloader. Skips it for in-page #links, repeat visits in the same session and
 * (via CSS) when JS is off. Its own timer is the last-resort unlock if hydration ever fails.
 */
const BOOT = `(function(){try{var d=document.documentElement;
if(location.hash||sessionStorage.getItem("f9-pre"))return;
window.__f9t0=performance.now();d.classList.add("f9-loading");
setTimeout(function(){d.classList.remove("f9-loading","f9-reveal")},${CAP_MS + 4000});
}catch(e){}})();`;

export function PreloaderBoot() {
  return <script dangerouslySetInnerHTML={{ __html: BOOT }} />;
}

/**
 * Cinematic preloader. Waits for REAL readiness - fonts, the hero poster (decoded) and the hero video's first
 * presented frame - never a bare timer, bounded by CAP_MS. Slow network / autoplay refused / video error all
 * end in the same graceful path: dissolve onto the already-visible hero poster and keep loading the video.
 * No percentages: the line is an honest indeterminate animation.
 */
export function Preloader({
  label = "Preparing the experience",
}: {
  label?: string;
}) {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("f9-loading")) {
      markRevealed();
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = (window as unknown as { __f9t0?: number }).__f9t0 ?? 0;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    const poster = document.querySelector<HTMLImageElement>("[data-hero-poster]");
    const posterReady = !poster
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          const decode = () =>
            (poster.decode?.() ?? Promise.resolve()).then(resolve, resolve);
          if (poster.complete) decode();
          else {
            poster.addEventListener("load", decode, { once: true });
            poster.addEventListener("error", () => resolve(), { once: true });
          }
        });
    const fontsReady = document.fonts?.ready.then(() => {}) ?? Promise.resolve();

    const ready = Promise.all([posterReady, fontsReady, heroReady]);
    const remaining = Math.max(800, CAP_MS - (performance.now() - t0));
    let dead = false;

    (async () => {
      await Promise.race([ready, wait(remaining)]);
      await wait(reduced ? 0 : Math.max(0, MIN_MS - (performance.now() - t0)));
      if (dead) return;
      performance.mark("f9:reveal");
      html.classList.add("f9-reveal"); // overlay dissolves over the hero
      markRevealed(); // hero copy starts its own intro now
      await wait(reduced ? 20 : FADE_MS);
      if (dead) return;
      html.classList.remove("f9-loading", "f9-reveal");
      try {
        sessionStorage.setItem("f9-pre", "1");
      } catch {}
      // Scroll lock changed the viewport; re-measure every pin / trigger once layout is final.
      ScrollTrigger.refresh();
    })();
    return () => {
      dead = true;
      // Left the page mid-load (not a StrictMode remount, which keeps the overlay in the DOM): unlock.
      queueMicrotask(() => {
        if (document.getElementById("f9-preloader")) return;
        html.classList.remove("f9-loading", "f9-reveal");
        markRevealed();
      });
    };
  }, []);

  return (
    <div
      id="f9-preloader"
      className="f9-pre"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="f9-pre__inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="f9-pre__logo"
          src="/brand/logo-mark.png"
          width={400}
          height={346}
          alt=""
          fetchPriority="high"
        />
        <span className="f9-pre__line" aria-hidden="true" />
        <p className="f9-pre__text">{label}</p>
      </div>
    </div>
  );
}
