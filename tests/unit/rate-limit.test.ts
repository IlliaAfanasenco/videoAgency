import { describe, expect, it } from "vitest";
import { RateLimiter } from "@/lib/rate-limit";

const limiter = (over: Partial<{ max: number; maxKeys: number }> = {}) =>
  new RateLimiter({ max: 2, windowMs: 1000, maxKeys: 3, ...over });

describe("RateLimiter", () => {
  it("blocks after the maximum and says when to come back", () => {
    const l = limiter();
    expect(l.hit("a", 0).allowed).toBe(true);
    expect(l.hit("a", 100).allowed).toBe(true);
    expect(l.hit("a", 400)).toEqual({ allowed: false, retryAfterSeconds: 1 });
  });

  it("opens again when the window is over, even for a client that kept trying", () => {
    const l = limiter();
    for (let t = 0; t < 1000; t += 100) l.hit("a", t);
    expect(l.hit("a", 999).allowed).toBe(false);
    expect(l.hit("a", 1000).allowed).toBe(true);
  });

  it("counts every client on its own", () => {
    const l = limiter({ max: 1 });
    expect(l.hit("a", 0).allowed).toBe(true);
    expect(l.hit("b", 0).allowed).toBe(true);
    expect(l.hit("a", 1).allowed).toBe(false);
  });

  it("never stores more than maxKeys clients", () => {
    const l = limiter();
    for (let i = 0; i < 10_000; i++) l.hit(`client-${i}`, i % 7);
    expect(l.size).toBeLessThanOrEqual(3);
  });

  it("makes room by dropping expired clients before live ones", () => {
    const l = limiter({ max: 1 });
    l.hit("old-1", 0);
    l.hit("old-2", 0);
    l.hit("live", 900);
    l.hit("new", 1500);
    expect(l.size).toBe(2);
    expect(l.hit("live", 1500).allowed).toBe(false);
  });

  it("drops the oldest client when all are live", () => {
    const l = limiter({ max: 1 });
    l.hit("a", 0);
    l.hit("b", 1);
    l.hit("c", 2);
    l.hit("d", 3);
    expect(l.hit("c", 4).allowed).toBe(false);
    expect(l.hit("a", 4).allowed).toBe(true); // was forgotten
  });

  it("treats a returning client as new when looking for the oldest", () => {
    const l = limiter({ max: 1 });
    l.hit("a", 0);
    l.hit("b", 500);
    l.hit("c", 600);
    l.hit("a", 1100); // new window for a: b is the oldest now
    l.hit("d", 1200);
    expect(l.hit("a", 1300).allowed).toBe(false);
  });
});
