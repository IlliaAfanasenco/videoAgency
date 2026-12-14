import { afterEach, describe, expect, it, vi } from "vitest";
import { clientKey, readJson as read, trustedProxyHops } from "@/lib/request";

const url = "http://localhost/api/contact";
/** A body without Content-Length, delivered in pieces, that reports how much was pulled. */
function streamed(chunks: Uint8Array[]) {
  let pulled = 0;
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      if (pulled < chunks.length) c.enqueue(chunks[pulled++]);
      else c.close();
    },
    cancel: () => void (cancelled = true),
  });
  const request = new Request(url, {
    method: "POST",
    body,
    duplex: "half",
  } as RequestInit);
  return { request, pulled: () => pulled, cancelled: () => cancelled };
}
const bytes = (s: string) => new TextEncoder().encode(s);

const readJson = (r: Request, maxBytes: number) => read(r, maxBytes, 5000);

describe("readJson", () => {
  it("parses a body, also when a character is split between chunks", async () => {
    const all = bytes('{"a":"äΩ🚁"}');
    const { request } = streamed([...all].map((b) => Uint8Array.of(b)));
    expect(await readJson(request, 100)).toEqual({
      ok: true,
      value: { a: "äΩ🚁" },
    });
  });

  it("accepts exactly the limit and refuses one byte more", async () => {
    const body = JSON.stringify("x".repeat(98));
    const post = () => new Request(url, { method: "POST", body });
    expect((await readJson(post(), 100)).ok).toBe(true);
    expect(await readJson(post(), 99)).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  it("stops reading an endless body without Content-Length", async () => {
    const s = streamed(Array(1000).fill(bytes("x".repeat(1000))));
    expect(await readJson(s.request, 5000)).toEqual({
      ok: false,
      reason: "too_large",
    });
    expect(s.pulled()).toBeLessThan(10);
    expect(s.cancelled()).toBe(true);
  });

  it("refuses by Content-Length before reading", async () => {
    const request = new Request(url, {
      method: "POST",
      body: "{}",
      headers: { "content-length": "5000000" },
    });
    expect(await readJson(request, 100)).toMatchObject({ reason: "too_large" });
    expect(request.bodyUsed).toBe(false);
  });

  it.each(["", "{", "not json"])("reports %j as invalid", async (body) => {
    const request = new Request(url, { method: "POST", body });
    expect(await readJson(request, 100)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("reports broken UTF-8 as invalid", async () => {
    const { request } = streamed([Uint8Array.of(0x22, 0xff, 0x22)]);
    expect(await readJson(request, 100)).toMatchObject({ reason: "invalid" });
  });
});

describe("readJson deadline", () => {
  afterEach(() => void vi.useRealTimers());

  /** Sends one piece every `everyMs`, forever; the sender of a slow-body attack. */
  function dripping(everyMs: number, cancel = () => {}) {
    let timer: ReturnType<typeof setInterval>;
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        timer = setInterval(() => c.enqueue(bytes(" ")), everyMs);
      },
      cancel() {
        clearInterval(timer);
        return cancel();
      },
    });
    return new Request(url, {
      method: "POST",
      body,
      duplex: "half",
    } as RequestInit);
  }

  it("gives up on a body that never ends, however steadily it drips", async () => {
    vi.useFakeTimers();
    const cancelled = vi.fn();
    const result = read(dripping(100, cancelled), 100_000, 5000);
    await vi.advanceTimersByTimeAsync(4999);
    expect(cancelled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toEqual({ ok: false, reason: "timeout" });
    expect(cancelled).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("gives up on silence, even when the stream cannot be cancelled", async () => {
    vi.useFakeTimers();
    const never = dripping(1e9, () => new Promise<void>(() => {}) as never);
    const result = read(never, 100, 5000);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await result).toMatchObject({ reason: "timeout" });
  });

  it("leaves no timer behind", async () => {
    vi.useFakeTimers();
    for (const [body, limit] of [
      ["{}", 100],
      ["{", 100],
      ["x".repeat(50), 10],
    ] as const) {
      const { request } = streamed([bytes(body)]);
      await read(request, limit, 5000);
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  it("releases the stream when the body is broken", async () => {
    const s = streamed([Uint8Array.of(0xff), bytes("x"), bytes("y")]);
    expect(await readJson(s.request, 100)).toMatchObject({ reason: "invalid" });
    expect(s.cancelled()).toBe(true);
  });

  it("reports a connection that breaks off as invalid", async () => {
    const body = new ReadableStream({
      pull: (c) => c.error(new Error("aborted")),
    });
    const request = new Request(url, {
      method: "POST",
      body,
      duplex: "half",
    } as RequestInit);
    expect(await readJson(request, 100)).toMatchObject({ reason: "invalid" });
  });
});

describe("clientKey", () => {
  const key = (xff: string | null, hops: number) =>
    clientKey(
      new Headers(xff === null ? {} : { "x-forwarded-for": xff }),
      hops,
    );

  it("believes nothing unless a proxy is declared", () => {
    expect(key("203.0.113.7", 0)).toBe("unknown");
    expect(key("1.1.1.1, 203.0.113.7", 0)).toBe("unknown");
  });

  it("ignores everything the client wrote in front of the proxy's entry", () => {
    expect(key("1.1.1.1, 2.2.2.2, 203.0.113.7", 1)).toBe("203.0.113.7");
    expect(key("<script>,, 203.0.113.7", 1)).toBe("203.0.113.7");
  });

  it("counts several trusted proxies from the right", () => {
    expect(key("6.6.6.6, 203.0.113.7, 10.0.0.1", 2)).toBe("203.0.113.7");
    expect(key("203.0.113.7,10.0.0.1 , 10.0.0.2", 3)).toBe("203.0.113.7");
  });

  it.each([
    ["shorter than declared", "203.0.113.7", 2],
    ["much shorter than declared", "203.0.113.7, 10.0.0.1", 5],
    ["an empty entry", "203.0.113.7, ", 2],
    ["an empty entry in front", ", 10.0.0.1", 2],
    ["a name behind the client", "203.0.113.7, proxy.internal", 2],
    ["garbage behind the client", "203.0.113.7, unknown, 10.0.0.1", 3],
    ["a name as the client", "example.com", 1],
    ["a port", "203.0.113.7:99", 1],
    ["a bracketed address", "[2001:db8::1]", 1],
    ["a number that is no address", "203.0.113.999", 1],
    ["an overlong value", "x".repeat(10_000), 1],
    ["an empty header", "", 1],
    ["no header", null, 1],
  ])("does not guess: %s", (_, xff, hops) => {
    expect(key(xff, hops)).toBe("unknown");
  });

  it("groups IPv6 by /64 and unwraps mapped IPv4", () => {
    const one = (ip: string) => key(ip, 1);
    expect(one("2001:db8:1:2:aaaa::1")).toBe(one("2001:0DB8:1:2:bbbb::2"));
    expect(one("2001:db8:1:2::1")).not.toBe(one("2001:db8:1:3::1"));
    expect(one("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(one("::ffff:203.0.113.7")).toBe("203.0.113.7");
    expect(one("::1")).toBe("0:0:0:0::/64");
  });
});

describe("trustedProxyHops", () => {
  it.each([
    [undefined, 0],
    ["", 0],
    ["0", 0],
    ["1", 1],
    [" 2 ", 2],
    ["10", 10],
    ["11", 0],
    ["-1", 0],
    ["1.5", 0],
    ["1e0", 0],
    ["0x1", 0],
    ["true", 0],
  ])("%j -> %d", (value, hops) => {
    expect(trustedProxyHops(value)).toBe(hops);
  });

  it("is off when the environment does not set it", () => {
    vi.stubEnv("TRUSTED_PROXY_HOPS", undefined);
    expect(trustedProxyHops()).toBe(0);
    vi.unstubAllEnvs();
  });
});
