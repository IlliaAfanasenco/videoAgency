import { isRevealed, onReveal, preloaderActive } from "@/lib/preload";

/**
 * Single video strategy for the whole site (hero, loops, showcase, About clips).
 *
 *  LOADING   Non-hero videos start with NO src, so nothing is requested by accident. When one comes within
 *            ~1.5 viewports of the screen it is queued; at most MAX_LOADING files download at once, the
 *            closest one (scroll direction weighted) goes first. A slot is freed on canplaythrough /
 *            suspend / error / timeout. Slots are released only when the browser reports the file is
 *            buffered enough - we never fetch() a video ourselves (no duplicate request, no extra memory).
 *            A URL that was already attached once (same file in two places) takes no slot: the browser
 *            serves it from its media cache. While the first-visit preloader is up the queue is closed so
 *            the hero owns the bandwidth. Resources are never unloaded.
 *  PLAYBACK  Only videos that are actually on screen play, at most MAX_PLAYING at a time (largest visible
 *            share wins). Everything else is paused. Hidden tab / reduced motion pauses everything.
 *  STATE     idle | loading | ready | playing | buffering | error, mirrored to `data-state`.
 *            `data-shown` is set once the first frame exists and never removed, so the poster -> video
 *            hand-over happens exactly once (CSS fades the video in) and buffering never flashes the poster.
 *            waiting/stalled only change the state; they never touch the global preloader.
 */
type VideoState =
  "idle" | "loading" | "ready" | "playing" | "buffering" | "error";

const MAX_LOADING = 2;
const MAX_PLAYING = 3;
const SLOT_TIMEOUT = 12000;
const MIN_RATIO = 0.1;

type ManagedOptions = {
  /** Resolves the single file for this viewport (called once, when loading starts). Omit if the element already has a src/<source>. */
  resolveSrc?: () => string | undefined;
  /** Extra play gate (e.g. a hidden layer of a stage). */
  canPlay?: () => boolean;
  /** Hero-class media: loads on its own (SSR <source>), plays whenever any part is visible, outside the pool. */
  eager?: boolean;
};

type Entry = {
  el: HTMLVideoElement;
  opts: ManagedOptions;
  warmed: boolean;
  ratio: number;
  release: (() => void) | null;
  cleanup: () => void;
};

const entries = new Map<HTMLVideoElement, Entry>();
const queue = new Set<Entry>();
const attachedUrls = new Set<string>();
let loading = 0;
let warmIO: IntersectionObserver | null = null;
let playIO: IntersectionObserver | null = null;
let globalsBound = false;
let dir: 1 | -1 = 1;

const prefersReduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = () =>
  Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData,
  );
const gateOpen = () => isRevealed() || !preloaderActive();

function setState(e: Entry, s: VideoState) {
  if (e.el.dataset.state !== s) e.el.dataset.state = s;
}
function markShown(e: Entry) {
  if (!e.el.dataset.shown) e.el.dataset.shown = "1";
}

function distance(e: Entry) {
  const r = e.el.getBoundingClientRect();
  const d = r.top + r.height / 2 - window.innerHeight / 2;
  // Content behind the scroll direction is less likely to be needed next.
  return d * dir < 0 ? Math.abs(d) * 2.5 : Math.abs(d);
}

function pump() {
  if (!gateOpen()) return;
  while (loading < MAX_LOADING && queue.size) {
    let best: Entry | null = null;
    let bestD = Infinity;
    queue.forEach((e) => {
      const d = distance(e);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    });
    if (!best) break;
    start(best);
  }
}

function start(e: Entry) {
  queue.delete(e);
  if (e.warmed) return;
  e.warmed = true;
  const { el, opts } = e;
  const url = opts.resolveSrc?.();
  if (!url) return; // element carries its own <source>; the browser already loads it
  const hasSlot = !attachedUrls.has(url);
  attachedUrls.add(url);
  if (el.getAttribute("src") !== url) {
    el.preload = "auto";
    el.src = url;
  }
  setState(e, "loading");
  if (!hasSlot) return;
  loading++;
  let done = false;
  const free = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    ["canplaythrough", "suspend", "error", "abort"].forEach((n) =>
      el.removeEventListener(n, free),
    );
    e.release = null;
    loading = Math.max(0, loading - 1);
    pump();
  };
  const timer = window.setTimeout(free, SLOT_TIMEOUT);
  ["canplaythrough", "suspend", "error", "abort"].forEach((n) =>
    el.addEventListener(n, free),
  );
  e.release = free;
}

function syncPlay() {
  const blocked = prefersReduced() || document.hidden;
  const pool: Entry[] = [];
  entries.forEach((e) => {
    const allowed = !blocked && (e.opts.canPlay?.() ?? true);
    if (e.opts.eager) {
      if (allowed && e.ratio > 0) e.el.play().catch(() => {});
      else e.el.pause();
    } else if (allowed && e.ratio >= MIN_RATIO) pool.push(e);
    else e.el.pause();
  });
  pool
    .sort((a, b) => b.ratio - a.ratio)
    .forEach((e, i) => {
      if (i < MAX_PLAYING) {
        // Visible but not requested yet (queue busy / still closed): promote it past the queue.
        if (!e.warmed) start(e);
        e.el.play().catch(() => {});
      } else e.el.pause();
    });
}

function ensureObservers() {
  if (warmIO) return;
  warmIO = new IntersectionObserver(
    (list) => {
      list.forEach((item) => {
        const e = entries.get(item.target as HTMLVideoElement);
        if (!e || e.warmed || e.opts.eager) return;
        if (!item.isIntersecting) {
          queue.delete(e);
          return;
        }
        if (prefersReduced() || saveData()) return; // only load what is actually shown
        queue.add(e);
      });
      pump();
    },
    { rootMargin: "150% 50% 150% 50%" },
  );
  playIO = new IntersectionObserver(
    (list) => {
      list.forEach((item) => {
        const e = entries.get(item.target as HTMLVideoElement);
        if (!e) return;
        e.ratio = item.isIntersecting ? item.intersectionRatio : 0;
      });
      syncPlay();
    },
    { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  );
}

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  let lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", syncPlay);
  window
    .matchMedia("(prefers-reduced-motion: reduce)")
    .addEventListener("change", syncPlay);
  if (!isRevealed()) onReveal(pump);
}

/**
 * Put a muted looping <video> under management. Returns `sync` (re-evaluate play gate, e.g. after
 * `canPlay` changed) and `destroy`.
 */
export function manageVideo(el: HTMLVideoElement, opts: ManagedOptions = {}) {
  ensureObservers();
  bindGlobals();
  el.muted = true;
  el.defaultMuted = true;
  el.dataset.managed = "1";
  const e: Entry = {
    el,
    opts,
    warmed: Boolean(opts.eager),
    ratio: 0,
    release: null,
    cleanup: () => {},
  };
  entries.set(el, e);
  setState(e, el.readyState >= 2 ? "ready" : "idle");
  if (el.readyState >= 2) markShown(e);

  const on = (name: string, fn: () => void) => {
    el.addEventListener(name, fn);
    return () => el.removeEventListener(name, fn);
  };
  const offs = [
    on(
      "loadstart",
      () => el.dataset.state === "idle" && setState(e, "loading"),
    ),
    on("loadeddata", () => {
      markShown(e);
      if (el.paused) setState(e, "ready");
    }),
    on("playing", () => {
      markShown(e);
      setState(e, "playing");
    }),
    on("waiting", () => setState(e, "buffering")),
    on("stalled", () => {
      if (!el.paused && el.readyState < 3) setState(e, "buffering");
    }),
    on("pause", () => el.readyState >= 2 && setState(e, "ready")),
    on("error", () => setState(e, "error")),
  ];
  e.cleanup = () => {
    offs.forEach((f) => f());
    e.release?.();
    queue.delete(e);
    warmIO?.unobserve(el);
    playIO?.unobserve(el);
    entries.delete(el);
    el.pause();
  };
  warmIO!.observe(el);
  playIO!.observe(el);
  return {
    sync: syncPlay,
    destroy: e.cleanup,
  };
}

/** Picks the file for the current viewport: `mobile` below 768px, otherwise `desktop`. */
export const pickSrc = (desktop: string, mobile?: string) =>
  mobile && window.matchMedia("(max-width: 767px)").matches ? mobile : desktop;

/**
 * Call when a component with `<source media>` (in <picture> or <video>) unmounts. Chromium keeps a media-query /
 * viewport listener for such <source> and <img> elements alive after they have left the document, and through
 * them the whole old page: about 2,900 DOM nodes per client-side visit to the home page (heap snapshot,
 * .artifacts/production-readiness/perf/leak.txt). Taking the <source> elements out makes the browser re-select
 * without media queries, which releases those listeners. Only for nodes already out of the page: nothing visible.
 */
export function releaseMediaQueries(root: Element | null | undefined) {
  // Still in the page (StrictMode re-running effects, a hidden <Activity>): keep the markup untouched.
  if (!root || root.isConnected) return;
  root.querySelectorAll("source[media]").forEach((s) => s.remove());
}
