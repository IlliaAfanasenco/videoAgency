"use client";
import Link from "next/link";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { coverSet } from "@/lib/cover";
import {
  PlayButton,
  VideoLayer,
  useInlinePlayer,
} from "@/components/ui/InlineVideo";
import type { Service } from "@/data/services";

/**
 * Cinematic card whose frame follows the film's own aspect ratio (9:16 or 16:9): preview loop, cover and the
 * inline player share one box, so nothing is cropped, stretched or letter-boxed and Play never resizes it.
 * Play opens the film inside the card (no modal); "Portfolio ansehen" opens the portfolio with the matching filter.
 * Text overlays the frame from lg up; below lg it sits under the frame so small landscape frames stay clean.
 */
export function ServiceCard({
  service,
  title,
  description,
  index,
  href,
  portfolio,
  play,
  close,
  className = "",
}: {
  service: Pick<Service, "image" | "video" | "film" | "orientation">;
  title: string;
  description: string;
  index: number;
  href: string;
  portfolio: string;
  play: string;
  close: string;
  className?: string;
}) {
  const { playing, start, stop, playButton } = useInlinePlayer();
  const aspect =
    service.orientation === "portrait" ? "aspect-[9/16]" : "aspect-video";
  return (
    <article
      data-reveal
      className={`group relative block min-w-0 bg-[#111] transition-opacity duration-500 xl:group-hover/grid:[&:not(:hover)]:opacity-55 ${className}`}
    >
      <div className={`relative w-full overflow-hidden ${aspect}`}>
        <LoopVideo
          src={service.video}
          poster={service.image}
          posterSet={coverSet(service.image, service.orientation)}
          posterSizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 40vw"
          className="absolute inset-0 size-full object-cover transition duration-[900ms] ease-out motion-safe:group-hover:scale-[1.04] "
          active={!playing}
        />
        <span
          className={`absolute inset-0 bg-linear-to-t from-black/0 via-transparent to-black/15 transition-opacity duration-300 xl:from-black/70 ${playing ? "opacity-0" : ""}`}
        />
        <span
          className={`absolute left-5 top-5 flex items-center gap-3 text-[10px] tracking-[.2em] text-white/75 transition-opacity duration-300 sm:left-8 sm:top-8 ${playing ? "opacity-0" : ""}`}
        >
          {String(index + 1).padStart(2, "0")}
          <span
            aria-hidden="true"
            className="h-px w-8 origin-left bg-gold/70 transition-all duration-500 group-hover:w-16"
          />
        </span>
        {!playing && (
          <PlayButton
            ref={playButton}
            onClick={start}
            label={`${play}: ${title}`}
            className={`absolute z-10 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${service.orientation === "portrait" ? "xl:top-[32%]" : "xl:left-auto xl:right-6 xl:top-6 xl:size-14 xl:translate-x-0 xl:translate-y-0"}`}
          />
        )}
        {playing && (
          <VideoLayer
            src={service.film}
            poster={service.image}
            closeLabel={close}
            onClose={stop}
          />
        )}
      </div>
      <div
        className={`px-1 pb-2 pt-5 transition-opacity duration-300 xl:pointer-events-none xl:absolute xl:inset-x-8 xl:bottom-8 xl:p-0 ${playing ? "xl:opacity-0" : ""}`}
      >
        <h3 className="block text-[clamp(1.5rem,2.6vw,2.7rem)] font-light uppercase leading-[1.05] tracking-[-.02em] transition-transform duration-500 xl:group-hover:-translate-y-1">
          {title}
        </h3>
        <p className="mt-3 block max-w-md text-sm leading-6 text-white/75">
          {description}
        </p>
        <Link
          href={href}
          className="mt-3 flex min-h-11 w-fit xl:pointer-events-auto items-center gap-3 text-[11px] tracking-[.14em] text-white/90 transition hover:text-white xl:mt-5"
        >
          {portfolio}
          <span
            aria-hidden="true"
            className="text-lg leading-none text-gold transition-transform duration-300 group-hover:translate-x-1.5"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}
