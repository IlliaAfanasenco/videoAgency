"use client";
import { useEffect, useRef } from "react";

// Muted looping clip for cards. Plays only near the viewport; the poster behind it is the fallback
// when autoplay is blocked or reduced motion is on.
export function LoopVideo({
  src,
  poster,
  className = "",
  style,
  active = true,
  hq,
}: {
  src: string;
  poster: string;
  className?: string;
  style?: React.CSSProperties;
  /** When false the clip stays paused (e.g. a hidden layer of a stage). */
  active?: boolean;
  /** Test-only HQ encode, used when the page is opened with `?<flag>=hq` on desktop widths. */
  hq?: { flag: string; src: string; poster: string };
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<() => void>(() => {});
  useEffect(() => {
    activeRef.current = active;
    syncRef.current();
  }, [active]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    if (
      hq &&
      new URLSearchParams(window.location.search).get(hq.flag) === "hq" &&
      !window.matchMedia("(max-width: 767px)").matches
    ) {
      v.src = hq.src;
      posterRef.current?.setAttribute("src", hq.poster);
      v.load();
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let near = false;
    const sync = () => {
      if (near && activeRef.current && !reduced.matches && !document.hidden)
        v.play().catch(() => {});
      else v.pause();
    };
    syncRef.current = sync;
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        sync();
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(v);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={posterRef}
        src={poster}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        style={style}
        className={className}
      />
      <video
        ref={ref}
        src={src}
        style={style}
        className={className}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
    </>
  );
}
