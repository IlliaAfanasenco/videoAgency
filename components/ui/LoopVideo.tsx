"use client";
import { useEffect, useRef } from "react";
import { manageVideo } from "@/lib/video-manager";

/**
 * Muted looping clip for cards and stages. The poster <img> is always underneath; the <video> has no src
 * until lib/video-manager decides it is close enough to load (see there for queueing, play pool and states),
 * and fades in only once its first frame exists (`video[data-managed]` rules in globals.css).
 */
export function LoopVideo({
  src,
  mobileSrc,
  poster,
  posterSet,
  posterSizes,
  className = "",
  style,
  active = true,
}: {
  src: string;
  /** Optional lighter file for viewports below 768px. */
  mobileSrc?: string;
  poster: string;
  /** Optional srcSet / sizes for the poster still (see lib/cover). */
  posterSet?: { srcSet?: string };
  posterSizes?: string;
  className?: string;
  style?: React.CSSProperties;
  /** When false the clip stays paused (e.g. a hidden layer of a stage). */
  active?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<() => void>(() => {});
  useEffect(() => {
    activeRef.current = active;
    syncRef.current();
  }, [active]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const h = manageVideo(v, {
      resolveSrc: () =>
        mobileSrc && window.matchMedia("(max-width: 767px)").matches
          ? mobileSrc
          : src,
      canPlay: () => activeRef.current,
    });
    syncRef.current = h.sync;
    return () => h.destroy();
  }, [src, mobileSrc]);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        {...posterSet}
        sizes={posterSet?.srcSet ? posterSizes : undefined}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        style={style}
        className={className}
      />
      <video
        ref={ref}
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
