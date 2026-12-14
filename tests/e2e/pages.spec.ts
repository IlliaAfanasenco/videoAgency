import AxeBuilder from "@axe-core/playwright";
import { expect, locales, open, test } from "./helpers";

const paths = [
  "",
  "/about",
  "/portfolio",
  "/pricing",
  "/impressum",
  "/datenschutz",
];

for (const locale of locales)
  for (const path of paths)
    test(`/${locale}${path} is complete`, async ({ page }) => {
      await open(page, `/${locale}${path}`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page).toHaveTitle(/FRAME NO\. 9/);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
    });

for (const path of paths)
  test(`accessibility of /de${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, `/de${path}`);
    const { violations } = await new AxeBuilder({ page })
      .disableRules(["color-contrast"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });

// Text that carries information meets WCAG AA (4.5:1). Deliberate exceptions of the approved design, each
// dimmed only while something else is highlighted:
const dimByDesign = [
  // process step numbers, lit one after the other by the scroll animation
  '[data-pj-card] [class~="text-white/40"]',
  // "Why" rows that are not the active one, and the "/ 03" beside the large active number
  '#why li[data-active="false"] h3',
  '#why [class~="pb-2"][class~="text-white/35"]',
];
for (const path of paths)
  test(`contrast of /de${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, `/de${path}`);
    let axe = new AxeBuilder({ page }).withRules(["color-contrast"]);
    for (const selector of dimByDesign) axe = axe.exclude(selector);
    const { violations } = await axe.analyze();
    expect(
      violations.flatMap((v) =>
        v.nodes.map((n) => `${n.target.join(" ")}: ${n.any[0]?.message}`),
      ),
    ).toEqual([]);
  });

test("no page scrolls sideways on the smallest phones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  for (const locale of locales)
    for (const path of paths) {
      await open(page, `/${locale}${path}`);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `/${locale}${path}`).toBeLessThanOrEqual(0);
    }
});

test("the bare domain leads to the German site", async ({ page }) => {
  await open(page, "/");
  await expect(page).toHaveURL(/\/de$/);
});

test("old service addresses lead to the filtered portfolio", async ({
  page,
}) => {
  await open(page, "/en/services/weddings-events");
  await expect(page).toHaveURL(/\/en\/portfolio\?filter=events,weddings$/);
});

test.describe("unknown addresses", () => {
  test("show a 404 in the language of the URL", async ({
    page,
    expectFailure,
  }) => {
    expectFailure({ path: "/uk/does-not-exist", status: 404 });
    const response = await page.goto("/uk/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "uk");
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "На головну" }),
    ).toHaveAttribute("href", "/uk");
  });

  for (const url of ["/fr", "/nope", "/de/work/nope", "/de/services/nope"])
    test(`${url} is a 404`, async ({ request }) => {
      expect((await request.get(url)).status()).toBe(404);
    });
});

test("no search engine indexing without a confirmed domain", async ({
  page,
  request,
}) => {
  await open(page, "/de");
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /",
  );
});

test("security headers are set", async ({ request }) => {
  const h = (await request.get("/de")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("internal pages are not published", async ({ request }) => {
  expect((await request.get("/hero-compare.html")).status()).toBe(404);
});
