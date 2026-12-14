import { beforeEach, describe, expect, it, vi } from "vitest";

// The mail provider is always this mock; an unexpected request fails the test.
const provider = vi.fn<typeof fetch>();
let POST: (request: Request) => Promise<Response>;

const valid = {
  name: "Ada",
  email: "ada@example.com",
  projectType: "drone-aerial",
  message: "A film about engines.",
  privacy: true,
};
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.7",
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(async () => {
  vi.resetModules(); // fresh rate limits
  vi.spyOn(console, "error").mockImplementation(() => {});
  provider
    .mockReset()
    .mockImplementation(async () => Response.json({ id: "mock-message-id" }));
  vi.stubGlobal("fetch", provider);
  vi.stubEnv("TRUSTED_PROXY_HOPS", "1");
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("CONTACT_TO_EMAIL", "studio@example.com");
  vi.stubEnv("CONTACT_FROM_EMAIL", "site@example.com");
  ({ POST } = await import("@/app/api/contact/route"));
});

describe("POST /api/contact", () => {
  it("sends a valid enquiry once", async () => {
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(provider).toHaveBeenCalledOnce();
    expect(String(provider.mock.calls[0][0])).toBe(
      "https://api.resend.com/emails",
    );
    const mail = JSON.parse(String(provider.mock.calls[0][1]?.body));
    expect(mail.subject).toBe("Neue Anfrage: Drohnen- und Luftaufnahmen – Ada");
  });

  it("reports field errors", async () => {
    const res = await post({ ...valid, email: "nope", privacy: false });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      error: "validation",
      errors: { email: "email", privacy: "privacy" },
    });
    expect(provider).not.toHaveBeenCalled();
  });

  it.each(["website", "contact_reference"])(
    "refuses a filled trap (%s) without confirming",
    async (field) => {
      const res = await post({ ...valid, [field]: "http://spam" });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "blocked" });
      expect(provider).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["broken JSON", "{", {}, 400],
    ["an array", [], {}, 400],
    ["too much data", { ...valid, message: "x".repeat(25_000) }, {}, 413],
    ["a form post", "name=Ada", { "content-type": "text/plain" }, 415],
    ["another site", valid, { "sec-fetch-site": "cross-site" }, 403],
    ["a sibling subdomain", valid, { "sec-fetch-site": "same-site" }, 403],
    [
      "a malformed submission id",
      { ...valid, submissionId: "1; drop" },
      {},
      400,
    ],
    ["a non-string submission id", { ...valid, submissionId: 42 }, {}, 400],
  ])("refuses %s", async (_, body, headers, status) => {
    expect((await post(body, headers)).status).toBe(status);
    expect(provider).not.toHaveBeenCalled();
  });

  it("answers 503 until mail is configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const res = await post(valid);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "not_configured" });
  });

  it("accepts a request from the page itself", async () => {
    const res = await post(valid, { "sec-fetch-site": "same-origin" });
    expect(res.status).toBe(200);
  });

  it.each([
    [
      "fails",
      async () => new Response("provider detail", { status: 500 }),
      503,
      "temporary",
    ],
    [
      "is unreachable",
      async () => Promise.reject(new TypeError("dns detail")),
      503,
      "temporary",
    ],
    [
      "refuses the request",
      async () => new Response("{}", { status: 403 }),
      502,
      "send_failed",
    ],
  ])(
    "never claims success when the provider %s",
    async (_, behaviour, status, error) => {
      provider.mockImplementation(behaviour);
      const res = await post(valid);
      expect(res.status).toBe(status);
      expect(await res.json()).toEqual({ error });
    },
  );

  it("limits messages per client, whatever the client claims in X-Forwarded-For", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++)
      statuses.push(
        (await post(valid, { "x-forwarded-for": `10.0.0.${i}, 203.0.113.7` }))
          .status,
      );
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429]);
    expect(provider).toHaveBeenCalledTimes(5);

    const other = await post(valid, { "x-forwarded-for": "198.51.100.1" });
    expect(other.status).toBe(200);
  });

  it.each([undefined, "0", "yes"])(
    "puts everyone under one limit while TRUSTED_PROXY_HOPS is %j",
    async (hops) => {
      vi.stubEnv("TRUSTED_PROXY_HOPS", hops);
      const statuses: number[] = [];
      for (let i = 0; i < 7; i++)
        statuses.push(
          (await post(valid, { "x-forwarded-for": `198.51.100.${i}` })).status,
        );
      expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429]);
    },
  );

  it("puts everyone under one limit when the proxy chain is too short", async () => {
    vi.stubEnv("TRUSTED_PROXY_HOPS", "2");
    for (let i = 0; i < 7; i++)
      await post(valid, { "x-forwarded-for": `198.51.100.${i}` });
    expect(provider).toHaveBeenCalledTimes(5);
  });

  it("answers 408 when the body does not arrive in time", async () => {
    vi.useFakeTimers();
    try {
      const pending = POST(
        new Request("http://localhost/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: new ReadableStream(),
          duplex: "half",
        } as RequestInit),
      );
      await vi.advanceTimersByTimeAsync(10_000);
      expect((await pending).status).toBe(408);
      expect(provider).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("says when to retry", async () => {
    for (let i = 0; i < 5; i++) await post(valid);
    const res = await post(valid);
    const retry = Number(res.headers.get("retry-after"));
    expect(retry).toBeGreaterThan(0);
    expect(retry).toBeLessThanOrEqual(600);
  });

  it("does not count typing mistakes as messages", async () => {
    for (let i = 0; i < 10; i++) await post({ ...valid, email: "nope" });
    expect((await post(valid)).status).toBe(200);
  });

  it("limits invalid requests too", async () => {
    for (let i = 0; i < 30; i++) await post("{");
    expect((await post("{")).status).toBe(429);
  });

  it("caps the total when every request comes from a new address", async () => {
    for (let i = 0; i < 60; i++)
      await post(valid, { "x-forwarded-for": `198.51.100.${i}` });
    expect(provider).toHaveBeenCalledTimes(50);
  });
});

describe("POST /api/contact: one logical submission is sent once", () => {
  const id = (n: number) => n.toString(16).padStart(32, "0");
  const key = (call: number) =>
    new Headers(provider.mock.calls[call][1]?.headers).get("idempotency-key");

  it("derives a provider key without visitor data", async () => {
    await post({ ...valid, submissionId: id(1) });
    expect(key(0)).toMatch(/^contact\/[0-9a-f]{64}$/);
    expect(key(0)).not.toContain(id(1));
  });

  it("retries a failed submission with the same key", async () => {
    provider.mockImplementationOnce(
      async () => new Response("{}", { status: 500 }),
    );
    expect((await post({ ...valid, submissionId: id(1) })).status).toBe(503);
    expect((await post({ ...valid, submissionId: id(1) })).status).toBe(200);
    expect(provider).toHaveBeenCalledTimes(2);
    expect(key(1)).toBe(key(0));
  });

  it("answers a retry of an accepted submission without sending again", async () => {
    expect((await post({ ...valid, submissionId: id(1) })).status).toBe(200);
    const again = await post({ ...valid, submissionId: id(1) });
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ ok: true });
    expect(provider).toHaveBeenCalledOnce();
  });

  it("joins a double click that arrives while the first request is still sending", async () => {
    let release = () => {};
    provider.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          release = () => resolve(Response.json({ id: "mock-message-id" }));
        }),
    );
    const first = post({ ...valid, submissionId: id(1) });
    const second = post({ ...valid, submissionId: id(1) });
    await vi.waitFor(() => expect(provider).toHaveBeenCalledOnce());
    release();
    expect((await first).status).toBe(200);
    expect((await second).status).toBe(200);
    expect(provider).toHaveBeenCalledOnce();
  });

  it("never reuses a key for changed content, even under the same id", async () => {
    await post({ ...valid, submissionId: id(1) });
    await post({ ...valid, message: "A different film.", submissionId: id(1) });
    expect(provider).toHaveBeenCalledTimes(2);
    expect(key(1)).not.toBe(key(0));
  });

  it("sends the same content again as a new submission under a new id", async () => {
    await post({ ...valid, submissionId: id(1) });
    await post({ ...valid, submissionId: id(2) });
    expect(provider).toHaveBeenCalledTimes(2);
    expect(key(1)).not.toBe(key(0));
  });

  it("still sends without a submission id (an older page), without a key", async () => {
    expect((await post(valid)).status).toBe(200);
    expect(key(0)).toBeNull();
  });
});
