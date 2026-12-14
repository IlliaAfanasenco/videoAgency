import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { onFirstFrame } from "@/lib/hero-playback";

// A browser reduced to its callback queues, so every moment of an unmount can be reproduced.
let frames: Map<number, () => void>;
let nextId: number;
const runFrame = () => {
  const due = [...frames.values()];
  frames.clear();
  due.forEach((fn) => fn());
};

beforeEach(() => {
  frames = new Map();
  nextId = 0;
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => {
    frames.set(++nextId, fn);
    return nextId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
});
afterEach(() => void vi.unstubAllGlobals());

function film({ readyState = 0, videoFrames = true } = {}) {
  const pending = new Map<number, () => void>();
  const callbacks = {
    requestVideoFrameCallback: (fn: () => void) => {
      pending.set(++nextId, fn);
      return nextId;
    },
    cancelVideoFrameCallback: (id: number) => pending.delete(id),
  };
  const video = Object.assign(new EventTarget(), {
    readyState,
    ...(videoFrames ? callbacks : {}),
  }) as unknown as HTMLVideoElement;
  return {
    video,
    pending,
    emit: (n: string) => video.dispatchEvent(new Event(n)),
  };
}

it("reports the frame the browser presents", () => {
  const shown = vi.fn();
  const { video, pending } = film();
  onFirstFrame(video, shown);
  pending.forEach((fn) => fn());
  expect(shown).toHaveBeenCalledOnce();
});

it("reports a decoded frame two animation frames later", () => {
  const shown = vi.fn();
  const { video, emit } = film();
  onFirstFrame(video, shown);
  emit("loadeddata");
  runFrame();
  expect(shown).not.toHaveBeenCalled();
  runFrame();
  expect(shown).toHaveBeenCalledOnce();
});

it("handles a film that was ready before", () => {
  const shown = vi.fn();
  onFirstFrame(film({ readyState: 4 }).video, shown);
  runFrame();
  runFrame();
  expect(shown).toHaveBeenCalledOnce();
});

it("falls back to the playing event", () => {
  const shown = vi.fn();
  const { video, emit } = film({ videoFrames: false });
  onFirstFrame(video, shown);
  emit("playing");
  expect(shown).toHaveBeenCalledOnce();
});

it("reports once and leaves nothing pending", () => {
  const shown = vi.fn();
  const { video, pending, emit } = film();
  onFirstFrame(video, shown);
  emit("loadeddata");
  [...pending.values()].forEach((fn) => fn());
  expect(pending.size + frames.size).toBe(0);
  emit("loadeddata");
  expect(frames.size).toBe(0);
  expect(shown).toHaveBeenCalledOnce();
});

it.each([0, 1])("cancels after %d animation frames", (passed) => {
  const shown = vi.fn();
  const { video, pending, emit } = film();
  const cancel = onFirstFrame(video, shown);
  emit("loadeddata");
  if (passed) runFrame();
  expect(frames.size).toBe(1);
  expect(pending.size).toBe(1);
  cancel();
  expect(frames.size).toBe(0);
  expect(pending.size).toBe(0);
  emit("loadeddata");
  emit("playing");
  runFrame();
  expect(shown).not.toHaveBeenCalled();
});

it("ignores a callback the browser delivers after cancelling", () => {
  const shown = vi.fn();
  const { video, pending } = film();
  const cancel = onFirstFrame(video, shown);
  const late = [...pending.values()];
  cancel();
  late.forEach((fn) => fn());
  expect(shown).not.toHaveBeenCalled();
});
