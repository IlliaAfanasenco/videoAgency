/**
 * Tiny shared state between the cinematic preloader, the hero video and the video manager.
 * No framework state: plain module-level signals, so nothing re-renders.
 *
 *  - `heroReady`  resolves once the hero's first video frame has really been presented
 *                 (or autoplay was refused / the file failed / reduced motion): "nothing more to wait for".
 *  - `onReveal`   fires when the preloader starts dissolving (immediately when no preloader is shown).
 */
let resolveHero: () => void = () => {};
export const heroReady = new Promise<void>((resolve) => {
  resolveHero = resolve;
});
export const settleHero = () => resolveHero();

let revealed = false;
const listeners = new Set<() => void>();

export const isRevealed = () => revealed;

export function markRevealed() {
  if (revealed) return;
  revealed = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

/** Runs `fn` once the preloader has started to dissolve. Returns an unsubscribe function. */
export function onReveal(fn: () => void): () => void {
  if (revealed) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** True while the first-visit preloader overlay is up (set by the inline boot script, see Preloader). */
export const preloaderActive = () =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains("f9-loading");
