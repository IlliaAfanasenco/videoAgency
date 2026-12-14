"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { coverSet } from "@/lib/cover";

/**
 * Inline player used by service cards and portfolio projects (never the hero background).
 * Cover + Play button; Play mounts a <video controls> inside the same box (pause, volume, seek, fullscreen
 * are the native controls). Nothing is downloaded before Play. Starting one film stops any other.
 * The box keeps its size; the film is letter-boxed (object-contain) so original proportions are kept.
 */
let stopCurrent: (() => void) | null = null;

export function useInlinePlayer() {
  const [playing, setPlaying] = useState(false);
  const playButton = useRef<HTMLButtonElement>(null);
  const wasPlaying = useRef(false);
  const stop = useCallback(() => setPlaying(false), []);
  const start = useCallback(() => {
    if (stopCurrent && stopCurrent !== stop) stopCurrent();
    stopCurrent = stop;
    setPlaying(true);
  }, [stop]);
  useEffect(
    () => () => {
      if (stopCurrent === stop) stopCurrent = null;
    },
    [stop],
  );
  // Closing removes the focused element; hand focus back to Play unless something else already took it.
  useEffect(() => {
    if (
      wasPlaying.current &&
      !playing &&
      document.activeElement === document.body
    )
      playButton.current?.focus({ preventScroll: true });
    wasPlaying.current = playing;
  }, [playing]);
  return { playing, start, stop, playButton };
}

export function PlayButton({
  ref,
  onClick,
  label,
  className = "",
}: {
  ref?: React.Ref<HTMLButtonElement>;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`group/play flex size-16 touch-manipulation items-center justify-center rounded-full border border-white/50 bg-black/35 text-base text-white backdrop-blur-sm transition duration-300 hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black sm:size-20 ${className}`}
    >
      <span aria-hidden="true" className="pointer-events-none ml-1">
        ▶
      </span>
    </button>
  );
}

/** The <video> itself plus a close button; fills its (relatively positioned) parent. */
export function VideoLayer({
  src,
  poster,
  closeLabel,
  onClose,
}: {
  src: string;
  poster: string;
  closeLabel: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // Started from a click: sound is allowed. If a browser still refuses, the native controls remain.
    ref.current?.play().catch(() => {});
    // The Play button is gone now: keyboard users continue on the player's own controls.
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="auto"
        onEnded={onClose}
        className="absolute inset-0 z-20 size-full bg-black object-contain"
      />
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute right-3 top-3 z-30 flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/55 text-2xl leading-none text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
      >
        ×
      </button>
    </>
  );
}

/** Portfolio video: cover with Play; the frame follows the film's orientation. */
export function InlineVideo({
  src,
  poster,
  title,
  orientation,
  playLabel,
  closeLabel,
  fit = false,
}: {
  src: string;
  poster: string;
  title: string;
  orientation: "landscape" | "portrait";
  playLabel: string;
  closeLabel: string;
  /** Mobile rail only (below md): size the frame to fit its parent's height, keeping the film's proportions. */
  fit?: boolean;
}) {
  const { playing, start, stop, playButton } = useInlinePlayer();
  return (
    <div
      className={`relative w-full overflow-hidden ${fit ? "max-md:bg-transparent md:bg-[#111]" : "bg-[#111]"} ${orientation === "portrait" ? "aspect-[9/16]" : "aspect-video"} ${fit && orientation === "portrait" ? "max-md:h-full max-md:w-auto" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        {...coverSet(poster, orientation)}
        sizes="(max-width: 767px) 100vw, 480px"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <span
        className={`pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent ${fit ? "max-md:hidden" : ""}`}
      />
      {!playing && (
        <PlayButton
          ref={playButton}
          onClick={start}
          label={`${playLabel}: ${title}`}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        />
      )}
      {playing && (
        <VideoLayer
          src={src}
          poster={poster}
          closeLabel={closeLabel}
          onClose={stop}
        />
      )}
    </div>
  );
}
