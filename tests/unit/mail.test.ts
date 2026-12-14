import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMailConfig, sendContactMail } from "@/lib/mail";

const config = {
  apiKey: "test-key",
  to: "studio@example.com",
  from: "Site <site@example.com>",
};
const values = {
  name: "Eve <script>",
  company: "",
  email: "eve@example.com",
  phone: "",
  projectType: "other",
  message: 'Line one\n<img src=x onerror="alert(1)">',
  privacy: true,
};
const log = () => vi.mocked(console.error).mock.calls.flat().join(" ");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("sendContactMail", () => {
  const send = (response: () => Promise<Response>, v = values) => {
    const fetch = vi.fn<typeof globalThis.fetch>(response);
    vi.stubGlobal("fetch", fetch);
    const result = sendContactMail(config, v, "Sonstiges");
    return { result, fetch };
  };

  it("escapes visitor input in the HTML part", async () => {
    const { result, fetch } = send(async () =>
      Response.json({ id: "mock-message-id" }),
    );
    expect(await result).toBe("accepted");
    const mail = JSON.parse(String(fetch.mock.calls[0][1]?.body));
    expect(mail.html).not.toMatch(/<script|<img/);
    expect(mail.html).toContain("Eve &lt;script&gt;");
    expect(mail.to).toEqual([config.to]);
    expect(mail.reply_to).toBe("eve@example.com");
  });

  it("keeps line breaks out of the subject and the field list", async () => {
    const { result, fetch } = send(
      async () => Response.json({ id: "mock-message-id" }),
      {
        ...values,
        name: "Eve\r\nBcc: all@example.com",
      },
    );
    await result;
    const mail = JSON.parse(String(fetch.mock.calls[0][1]?.body));
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.text).toContain("Name: Eve Bcc: all@example.com\n");
  });

  it("has a timeout and follows no redirect with the API key", async () => {
    const { result, fetch } = send(async () =>
      Response.json({ id: "mock-message-id" }),
    );
    await result;
    const init = fetch.mock.calls[0][1];
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(init?.redirect).toBe("error");
  });

  it.each(["{}", "null", "not JSON", '{"id":""}'])(
    "treats a 2xx without a message id as temporary",
    async (body) => {
      const { result } = send(async () => new Response(body));
      expect(await result).toBe("temporary");
    },
  );

  it.each([
    [400, "rejected"],
    [401, "rejected"],
    [403, "rejected"],
    [422, "rejected"],
    [429, "temporary"],
    [500, "temporary"],
    [503, "temporary"],
  ])(
    "never reports acceptance when the provider answers %d",
    async (status, expected) => {
      const { result } = send(
        async () => new Response("secret provider detail", { status }),
      );
      expect(await result).toBe(expected);
      expect(log()).toContain(String(status));
      expect(log()).not.toMatch(/secret|eve@|test-key/);
    },
  );

  it("logs the provider's error name, never its message", async () => {
    const { result } = send(async () =>
      Response.json(
        { name: "validation_error", message: "eve@example.com is invalid" },
        { status: 422 },
      ),
    );
    expect(await result).toBe("rejected");
    expect(log()).toContain("422 validation_error");
    expect(log()).not.toContain("eve@");
  });

  it.each([
    ["concurrent_idempotent_requests", "temporary"],
    ["invalid_idempotent_request", "rejected"],
  ])("treats 409 %s as %s", async (name, expected) => {
    const { result } = send(async () =>
      Response.json({ name, message: "x" }, { status: 409 }),
    );
    expect(await result).toBe(expected);
  });

  it.each([
    new TypeError("fetch failed"),
    new DOMException("t", "TimeoutError"),
  ])(
    "calls a network error (%s) temporary: the mail may have gone out",
    async (error) => {
      const { result } = send(async () => Promise.reject(error));
      expect(await result).toBe("temporary");
      expect(log()).not.toMatch(/eve@|test-key/);
    },
  );

  it("passes the idempotency key as a header, and none without one", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      Response.json({ id: "mock-message-id" }),
    );
    vi.stubGlobal("fetch", fetch);
    await sendContactMail(config, values, "Sonstiges", "contact/abc");
    await sendContactMail(config, values, "Sonstiges");
    const header = (i: number) =>
      new Headers(fetch.mock.calls[i][1]?.headers).get("idempotency-key");
    expect(header(0)).toBe("contact/abc");
    expect(header(1)).toBeNull();
    // A retry must be byte-identical, or Resend refuses it with 409.
    expect(fetch.mock.calls[0][1]?.body).toBe(fetch.mock.calls[1][1]?.body);
  });
});

describe("getMailConfig", () => {
  const env = {
    RESEND_API_KEY: " key ",
    CONTACT_TO_EMAIL: "a@example.com",
    CONTACT_FROM_EMAIL: "Site <b@example.com>",
  };

  it("reads a complete configuration", () => {
    expect(getMailConfig(env)).toEqual({
      apiKey: "key",
      to: "a@example.com",
      from: "Site <b@example.com>",
    });
  });

  it("is silent when nothing is configured", () => {
    expect(getMailConfig({})).toBeNull();
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each([
    ["RESEND_API_KEY", ""],
    ["RESEND_API_KEY", "two words"],
    ["CONTACT_TO_EMAIL", "nobody"],
    ["CONTACT_FROM_EMAIL", "Site <nobody>"],
  ])("refuses a wrong %s and names it without its value", (name, value) => {
    expect(getMailConfig({ ...env, [name]: value })).toBeNull();
    expect(log()).toContain(name);
    if (value) expect(log()).not.toContain(value);
  });
});
