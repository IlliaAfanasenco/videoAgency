/**
 * Media slots of the About / "Behind the Frame" page (/[locale]/about).
 *
 * Every slot is a short, muted, looping behind-the-scenes clip. A slot without `src`/`poster` renders a
 * neutral graphite placeholder (no stock footage). To go live, drop the real files into
 * `public/videos/about/` and fill in the paths below, e.g.
 *
 *   tall: {
 *     src: "/videos/about/tall.mp4",             // desktop/default file (H.264, muted, loop-friendly)
 *     mobileSrc: "/videos/about/tall-m.mp4",     // optional lighter file for <768px
 *     poster: "/videos/about/tall-poster.jpg",   // shown before playback / with reduced motion
 *     focus: "50% 30%",                          // optional object-position when cropping
 *   },
 *
 * Captions and titles live in the message files (messages/*.ts -> about.page.*), not here.
 * Recommended: 1080p max, 4-8 s loops, no audio track, < 6 MB per file.
 */
export type AboutClipId =
  "hero" | "tall" | "sideTop" | "sideBottom" | "craftA" | "craftB" | "closing";

export type AboutClip = {
  src?: string;
  mobileSrc?: string;
  poster?: string;
  /** CSS object-position used when the clip is cropped to the slot. */
  focus?: string;
  /** Shown on the placeholder only, e.g. "9:16 · vertical". */
  placeholder: string;
};

export const aboutClips: Record<AboutClipId, AboutClip> = {
  hero: { placeholder: "BTS 01 · 21:9 horizontal" },
  tall: {
    src: "/videos/about/tall.mp4",
    poster: "/videos/about/tall-poster.jpg",
    focus: "50% 40%",
    placeholder: "BTS 02 · 3:4 vertical",
  },
  sideTop: {
    src: "/videos/about/sideTop.mp4",
    poster: "/videos/about/sideTop-poster.jpg",
    focus: "50% 40%",
    placeholder: "BTS 03 · 4:3",
  },
  sideBottom: {
    src: "/videos/about/sideBottom.mp4",
    poster: "/videos/about/sideBottom-poster.jpg",
    focus: "50% 40%",
    placeholder: "BTS 04 · 1:1",
  },
  craftA: {
    src: "/videos/about/craftA.mp4",
    poster: "/videos/about/craftA-poster.jpg",
    focus: "50% 40%",
    placeholder: "BTS 05 · 16:10",
  },
  craftB: { placeholder: "BTS 06 · 16:10" },
  closing: { placeholder: "BTS 07 · 21:9 horizontal" },
};
