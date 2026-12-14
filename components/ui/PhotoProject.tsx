"use client";
import { useState } from "react";
import type { Photo } from "@/data/projects";

/** Photo project: large frame with prev/next and a thumbnail strip. Stays inside its card (no modal). */
export function PhotoProject({
  photos,
  title,
  labels,
}: {
  photos: Photo[];
  title: string;
  labels: { prev: string; next: string; photo: string };
}) {
  const [i, setI] = useState(0);
  const cur = photos[i];
  const first = photos[0];
  const n = photos.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const pad = (v: number) => String(v).padStart(2, "0");
  const btn =
    "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/40 text-lg text-white backdrop-blur-sm transition hover:bg-white hover:text-black";
  return (
    <div>
      <div
        className="relative w-full overflow-hidden bg-[#0b0b0b]"
        style={{ aspectRatio: `${first.width} / ${first.height}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={cur.src}
          src={cur.src}
          alt={`${title} ${i + 1}`}
          width={cur.width}
          height={cur.height}
          loading={i === 0 ? "lazy" : "eager"}
          decoding="async"
          className={`absolute inset-0 size-full ${cur.width / cur.height === first.width / first.height ? "object-cover" : "object-contain"}`}
        />
        {n > 1 && (
          <>
            <button
              type="button"
              aria-label={labels.prev}
              onClick={() => go(-1)}
              className={`${btn} left-3`}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={labels.next}
              onClick={() => go(1)}
              className={`${btn} right-3`}
            >
              →
            </button>
            <span className="absolute bottom-3 right-3 z-10 text-[10px] tabular-nums tracking-[.2em] text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,.8)]">
              {pad(i + 1)} / {pad(n)}
            </span>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {photos.map((p, idx) => (
            <li key={p.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setI(idx)}
                aria-label={`${labels.photo} ${idx + 1}`}
                aria-current={idx === i ? "true" : undefined}
                className={`block size-14 overflow-hidden border transition ${idx === i ? "border-gold" : "border-white/15 opacity-60 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumb}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
