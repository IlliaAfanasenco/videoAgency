"use client";
import { useEffect, useRef } from "react";
import type { AboutClip } from "@/data/about-media";
import { manageVideo, pickSrc } from "@/lib/video-manager";

/**
 * One behind-the-scenes loop. With a `src` it is an autoplaying muted loop (poster behind it);
 * without one it renders a graphite placeholder so the composition can be reviewed before the
 * real footage arrives. Fills its (relatively positioned) parent.
 */
export function BtsVideo({
  clip,
  index,
  className = "",
}: {
  clip: AboutClip;
  /** 1-based slot number, shown on the placeholder. */
  index: number;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const hasVideo = Boolean(clip.src);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const h = manageVideo(v, {
      resolveSrc: () => pickSrc(clip.src ?? "", clip.mobileSrc) || undefined,
    });
    return () => h.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasVideo]);

  if (!hasVideo && !clip.poster)
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-0 overflow-hidden bg-[#0c0c0b] ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgb(201_169_110/.10),transparent_60%),linear-gradient(135deg,#151514,#080808)]" />
        {/* viewfinder corner ticks */}
        {[
          "left-4 top-4 border-l border-t",
          "right-4 top-4 border-r border-t",
          "bottom-4 left-4 border-b border-l",
          "bottom-4 right-4 border-b border-r",
        ].map((c) => (
          <span key={c} className={`absolute size-5 border-gold/50 ${c}`} />
        ))}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
          <span className="flex items-center gap-2 text-[10px] tracking-[.25em] text-white/40">
            <span className="size-1.5 rounded-full bg-gold/70" />
            REC
          </span>
          <span className="px-4 text-[11px] uppercase tracking-[.2em] text-white/30">
            {clip.placeholder || `BTS 0${index}`}
          </span>
        </div>
      </div>
    );

  return (
    <>
      {clip.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={clip.poster}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          style={{ objectPosition: clip.focus }}
          className={`absolute inset-0 size-full object-cover ${className}`}
        />
      )}
      {hasVideo && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          style={{ objectPosition: clip.focus }}
          className={`absolute inset-0 size-full object-cover ${className}`}
        >
        </video>
      )}
    </>
  );
}
