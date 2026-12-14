/**
 * Calls `onShown` once, as soon as a frame of `video` is really on screen. Returns a function that cancels
 * everything still pending, after which `onShown` is never called.
 *
 * Chrome and Safari decode frame 0 on `loadeddata` even while autoplay still waits for more buffer, so that
 * is the earliest honest signal: two animation frames later it has been painted.
 * `requestVideoFrameCallback` (where supported) or `playing` are the other routes to the same moment.
 */
export function onFirstFrame(
  video: HTMLVideoElement,
  onShown: () => void,
): () => void {
  const events = new AbortController();
  const once = { once: true, signal: events.signal };
  let frame = 0;
  let videoFrame: number | undefined;

  const cancel = () => {
    events.abort();
    cancelAnimationFrame(frame);
    if (videoFrame !== undefined) video.cancelVideoFrameCallback(videoFrame);
  };
  const shown = () => {
    if (events.signal.aborted) return;
    cancel();
    onShown();
  };
  const afterTwoFrames = () => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(shown);
    });
  };

  if (video.readyState >= 2) afterTwoFrames();
  else video.addEventListener("loadeddata", afterTwoFrames, once);
  if (typeof video.requestVideoFrameCallback === "function")
    videoFrame = video.requestVideoFrameCallback(shown);
  else video.addEventListener("playing", shown, once);
  return cancel;
}
