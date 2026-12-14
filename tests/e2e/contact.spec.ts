import { connect } from "node:net";
import type { Page } from "@playwright/test";
import { controlledServer } from "../fixtures";
import { expect, open, test } from "./helpers";

// The endpoint is mocked everywhere but in the last block, so no message is ever sent.
type Reply = { status: number; body: object };
const answer = async (page: Page, reply: Reply, delay = 0) => {
  const received: Record<string, unknown>[] = [];
  await page.route("**/api/contact", async (route) => {
    received.push(route.request().postDataJSON());
    await new Promise((r) => setTimeout(r, delay));
    await route.fulfill({ status: reply.status, json: reply.body });
  });
  return received;
};

const submit = (page: Page) =>
  page.getByRole("button", { name: /Unverbindlich anfragen/ }).click();
async function fill(page: Page) {
  await page.getByLabel("Name und Nachname").fill("Ada Lovelace");
  await page.getByLabel("E-Mail", { exact: true }).fill("ada@example.com");
  await page.getByLabel("Projektart").selectOption("drone-aerial");
  await page.getByLabel("Projektbeschreibung").fill("Ein Film über Maschinen.");
  await page.getByRole("checkbox").check();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("an incomplete form is explained and nothing is sent", async ({
  page,
}) => {
  const received = await answer(page, { status: 200, body: { ok: true } });
  await open(page, "/de#contact");
  await submit(page);
  const name = page.getByLabel("Name und Nachname");
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription(
    "Bitte fülle dieses Feld aus.",
  );
  await name.fill("Ada");
  await expect(name).toHaveAttribute("aria-invalid", "false");
  expect(received).toEqual([]);
});

test("the first invalid field in reading order gets the focus", async ({
  page,
}) => {
  await answer(page, { status: 200, body: { ok: true } });
  await open(page, "/de#contact");
  await fill(page);
  await page.getByLabel("Telefonnummer").fill("abc"); // shown above the e-mail field
  await page.getByLabel("E-Mail", { exact: true }).fill("wrong");
  await submit(page);
  await expect(page.getByLabel("Telefonnummer")).toBeFocused();
});

test("numeric names and incomplete phones show a localized error and focus", async ({
  page,
}) => {
  const received = await answer(page, { status: 200, body: { ok: true } });
  await open(page, "/de#contact");
  await fill(page);
  const name = page.locator("#name");
  const phone = page.locator("#phone");
  await name.fill("123");
  await phone.fill("+972898");
  await submit(page);
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(/mindestens einem Buchstaben/);
  await name.fill("李");
  await submit(page);
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAccessibleDescription(/vollständige Telefonnummer/);
  await phone.fill("1----");
  await submit(page);
  await expect(phone).toBeFocused();
  expect(received).toHaveLength(0);
  await phone.fill("+972 54-123-4567");
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(received[0]).toMatchObject({
    name: "李",
    phone: "+972 54-123-4567",
    company: "",
  });
});

test("native dropdown choices have contrast and submission reads autofilled values", async ({
  page,
}) => {
  const received = await answer(page, { status: 200, body: { ok: true } });
  await open(page, "/de#contact");
  await fill(page);
  const select = page.getByRole("combobox", { name: "Projektart" });
  await expect(select).toHaveCSS("color-scheme", "dark");
  const colors = await select.locator("option").evaluateAll((options) =>
    options.map((option) => {
      const { color, backgroundColor } = getComputedStyle(option);
      return [color, backgroundColor];
    }),
  );
  expect(
    colors.every(
      ([text, background]) =>
        text === "rgb(255, 255, 255)" && background === "rgb(5, 5, 5)",
    ),
  ).toBe(true);
  await select.selectOption("weddings-events");
  // Simulate an autofill provider that updates inputs without dispatching a change event.
  await page.locator("#email").evaluate((el: HTMLInputElement) => {
    el.value = "autofill@example.com";
  });
  await expect(page.locator('input[name="contact_reference"]')).toBeHidden();
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(received[0]).toMatchObject({
    email: "autofill@example.com",
    projectType: "weddings-events",
    contact_reference: "",
  });
});

test("a complete form is sent once and confirmed", async ({ page }) => {
  const received = await answer(page, { status: 200, body: { ok: true } }, 500);
  await open(page, "/de#contact");
  await fill(page);
  await submit(page);
  await expect(
    page.getByRole("button", { name: /Wird gesendet/ }),
  ).toBeDisabled();
  const done = page
    .getByRole("status")
    .filter({ hasText: "Danke für deine Nachricht." });
  await expect(done).toBeVisible();
  await expect(done).toBeFocused();
  expect(received).toEqual([
    {
      name: "Ada Lovelace",
      company: "",
      email: "ada@example.com",
      phone: "",
      projectType: "drone-aerial",
      message: "Ein Film über Maschinen.",
      privacy: true,
      contact_reference: "",
      locale: "de",
      submissionId: expect.stringMatching(/^[0-9a-f]{32}$/),
    },
  ]);
});

test("a double click sends one request", async ({ page }) => {
  const received = await answer(page, { status: 200, body: { ok: true } }, 300);
  await open(page, "/de#contact");
  await fill(page);
  await page.getByRole("button", { name: /Unverbindlich anfragen/ }).dblclick();
  await expect(page.getByRole("status")).toBeVisible();
  expect(received).toHaveLength(1);
});

test("a retry of the same content reuses its submission id; changed content gets a new one", async ({
  page,
  expectFailure,
}) => {
  expectFailure({ path: "/api/contact", status: 503 });
  const ids: unknown[] = [];
  let replies = 0;
  await page.route("**/api/contact", async (route) => {
    ids.push(route.request().postDataJSON().submissionId);
    replies++;
    await route.fulfill(
      replies === 3
        ? { status: 200, json: { ok: true } }
        : { status: 503, json: { error: "temporary" } },
    );
  });
  await open(page, "/de#contact");
  await fill(page);
  await submit(page);
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    /nicht doppelt gesendet/,
  );
  await submit(page);
  await expect.poll(() => ids.length).toBe(2);
  await page.getByLabel("Projektbeschreibung").fill("Ein anderer Film.");
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(ids[1]).toBe(ids[0]);
  expect(ids[2]).not.toBe(ids[0]);
});

for (const [name, reply, text] of [
  [
    "not configured",
    { status: 503, body: { error: "not_configured" } },
    /noch nicht eingerichtet/,
  ],
  [
    "rate limited",
    { status: 429, body: { error: "rate_limited" } },
    /Zu viele Anfragen/,
  ],
  [
    "mail failure",
    { status: 502, body: { error: "send_failed" } },
    /konnte nicht gesendet werden/,
  ],
  [
    "server validation",
    { status: 422, body: { error: "validation", errors: { email: "email" } } },
    /markierten Felder/,
  ],
  [
    "a 200 that is not a confirmation",
    { status: 200, body: {} },
    /konnte nicht gesendet werden/,
  ],
] as const)
  test(`${name}: says so and keeps the text`, async ({
    page,
    expectFailure,
  }) => {
    if (reply.status >= 400)
      expectFailure({ path: "/api/contact", status: reply.status });
    await answer(page, reply);
    await open(page, "/de#contact");
    await fill(page);
    await submit(page);
    await expect(page.locator("form").getByRole("alert")).toHaveText(text);
    await expect(page.getByLabel("Projektbeschreibung")).toHaveValue(
      "Ein Film über Maschinen.",
    );
    await expect(
      page.getByRole("button", { name: /Unverbindlich anfragen/ }),
    ).toBeEnabled();
  });

test("no connection: says so and keeps the text", async ({
  page,
  expectFailure,
}) => {
  expectFailure({ path: "/api/contact", failed: true });
  await page.route("**/api/contact", (route) => route.abort());
  await open(page, "/de#contact");
  await fill(page);
  await submit(page);
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    /Keine Verbindung/,
  );
});

/** No request, navigation or URL of the page may carry what the visitor typed. */
function watchForLeaks(page: Page) {
  const leaks: string[] = [];
  const check = (url: string) => {
    // Not a bare "ada": random blob: ids (WebKit) contain it. The name shows up as "Lovelace".
    if (/ada(@|%40)|lovelace|example\.com|privacy=|email=/i.test(url))
      leaks.push(url);
  };
  page.on("request", (r) => check(r.url()));
  page.on("framenavigated", (f) => check(f.url()));
  return leaks;
}

async function typeWithoutScript(page: Page) {
  await page.locator("#name").fill("Ada Lovelace");
  await page.locator("#email").fill("ada@example.com");
  await page.locator("#projectType").selectOption("drone-aerial");
  await page.locator("#message").fill("Ein Film über Maschinen.");
  await page.locator('input[name="privacy"]').check();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the form cannot be submitted natively and offers e-mail instead", async ({
    page,
  }) => {
    const leaks = watchForLeaks(page);
    await page.goto("/de#contact");
    const button = page.locator('#contact-form button[type="submit"]');
    await expect(button).toBeDisabled();
    await expect(page.locator("#contact-form form")).toHaveAttribute(
      "method",
      "post",
    );
    await expect(
      page.locator("#contact-form").getByRole("link", {
        name: "studio@frame-no9.com",
      }),
    ).toHaveAttribute("href", "mailto:studio@frame-no9.com");
    await typeWithoutScript(page);
    await page.locator("#name").press("Enter");
    await button.click({ force: true });
    await page.waitForTimeout(500);
    expect(new URL(page.url()).search).toBe("");
    expect(new URL(page.url()).pathname).toBe("/de");
    expect(leaks).toEqual([]);
  });
});

test("before hydration, typing and pressing Enter puts nothing into the URL", async ({
  page,
}) => {
  const leaks = watchForLeaks(page);
  let hold = true;
  // Hold every script until the form has been filled in and Enter pressed.
  await page.route("**/_next/static/chunks/**", async (route) => {
    while (hold) await new Promise((r) => setTimeout(r, 50));
    await route.continue();
  });
  const received = await answer(page, { status: 200, body: { ok: true } });
  // With a #hash the first-visit overlay is skipped, as for any deep link.
  await page.goto("/de#contact", { waitUntil: "domcontentloaded" });
  await typeWithoutScript(page);
  await expect(
    page.locator('#contact-form button[type="submit"]'),
  ).toBeDisabled();
  await page.locator("#name").press("Enter");
  await page.waitForTimeout(500);
  expect(new URL(page.url()).search).toBe("");
  expect(received).toEqual([]);
  hold = false;
  await expect(page.locator('#contact-form button[type="submit"]')).toBeEnabled(
    { timeout: 20_000 },
  );
  expect(leaks).toEqual([]);
});

test.describe("real endpoint", () => {
  test.skip(
    !controlledServer,
    "only against the server started by Playwright, which cannot send mail",
  );
  test.use({ realContactEndpoint: true });

  test("refuses to pretend while mail is not configured", async ({
    page,
    expectFailure,
  }) => {
    expectFailure({ path: "/api/contact", status: 503 });
    await open(page, "/de#contact");
    await fill(page);
    const response = page.waitForResponse((r) =>
      r.url().endsWith("/api/contact"),
    );
    await submit(page);
    expect(await (await response).json()).toEqual({ error: "not_configured" });
    await expect(page.locator("form").getByRole("alert")).toHaveText(
      /noch nicht eingerichtet/,
    );
    await expect(page.locator("#message")).toHaveValue(
      "Ein Film über Maschinen.",
    );
    await expect(page.locator("#contact-form").getByRole("status")).toHaveCount(
      0,
    );
  });

  test("a filled honeypot shows an error with the draft still in the form", async ({
    page,
    expectFailure,
  }) => {
    expectFailure({ path: "/api/contact", status: 400 });
    await open(page, "/de#contact");
    await fill(page);
    await page
      .locator('input[name="contact_reference"]')
      .evaluate((el: HTMLInputElement) => {
        el.value = "filled";
      });
    const response = page.waitForResponse((r) =>
      r.url().endsWith("/api/contact"),
    );
    await submit(page);
    expect(await (await response).json()).toEqual({ error: "blocked" });
    await expect(page.locator("form").getByRole("alert")).toHaveText(
      /wurde blockiert/,
    );
    await expect(page.locator("#message")).toHaveValue(
      "Ein Film über Maschinen.",
    );
    await expect(page.locator("#contact-form").getByRole("status")).toHaveCount(
      0,
    );
  });

  test("rejects invalid fields on direct API requests", async ({ request }) => {
    const response = await request.post("/api/contact", {
      data: {
        name: "123",
        email: "ada@example.com",
        phone: "+972898",
        projectType: "drone-aerial",
        message: "Ein Film über Maschinen.",
        privacy: true,
      },
    });
    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({
      error: "validation",
      errors: { name: "name", phone: "phone" },
    });
  });

  test("hangs up on a body that does not arrive", async ({ baseURL }) => {
    const { hostname, port } = new URL(baseURL!);
    const started = Date.now();
    const socket = connect(Number(port), hostname);
    socket.write(
      "POST /api/contact HTTP/1.1\r\nHost: test\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{",
    );
    const answer = await new Promise<string>((resolve, reject) => {
      socket.once("data", (d) => resolve(String(d)));
      socket.once("error", reject);
    });
    socket.destroy();
    expect(answer).toMatch(/^HTTP\/1\.1 408 /);
    expect(Date.now() - started).toBeLessThan(15_000);
  });
});
