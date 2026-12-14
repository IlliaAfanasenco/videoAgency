"use client";
import { useEffect, useRef } from "react";
import { manageVideo, pickSrc, releaseMediaQueries } from "@/lib/video-manager";

// Desktop: the existing About Car HQ encode (10 Mbit/s cap). Mobile: the existing mobile encode.
const DESKTOP = {
  src: "/videos/about-car-desktop-hq.mp4",
  poster: "/videos/about-car-desktop-hq-poster.jpg",
};
const MOBILE = {
  src: "/videos/about-car-mobile.mp4",
  poster: "/videos/about-car-mobile-poster.jpg",
};

// Muted looping clip managed by lib/video-manager: loads when the section approaches, plays only while
// visible. The poster <picture> stays underneath (fallback for blocked autoplay / reduced motion) and the
// video fades in once its first frame exists.
export function ShowcaseVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const h = manageVideo(v, {
      resolveSrc: () => pickSrc(DESKTOP.src, MOBILE.src),
    });
    const root = v.parentElement;
    return () => {
      h.destroy();
      releaseMediaQueries(root);
    };
  }, []);

  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet={MOBILE.poster} />
        <img
          src={DESKTOP.poster}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <video
        ref={ref}
        data-showcase-video
        className="absolute inset-0 size-full object-cover"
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
