import type { Page } from "@playwright/test";
import { belowHeader, expect, open, test } from "./helpers";

test("switching the language keeps the page", async ({ page, isMobile }) => {
  await open(page, "/de/pricing");
  if (isMobile) await page.locator("[aria-controls=mobile-menu]").click();
  await page
    .getByRole("link", { name: "EL", exact: true })
    .locator("visible=true")
    .click();
  await expect(page).toHaveURL(/\/el\/pricing$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "el");
});

/** The visible language link (desktop header, or the opened mobile menu). */
async function language(page: Page, isMobile: boolean, code: string) {
  if (isMobile) await page.locator("[aria-controls=mobile-menu]").click();
  return page
    .getByRole("link", { name: code, exact: true })
    .locator("visible=true");
}

test("switching the language keeps the portfolio filter", async ({
  page,
  isMobile,
}) => {
  await open(page, "/de/portfolio");
  await page.getByRole("button", { name: "Hochzeiten" }).click();
  await expect(page).toHaveURL(/filter=weddings$/);
  await (await language(page, isMobile, "UK")).click();
  await expect(page).toHaveURL(/\/uk\/portfolio\?filter=weddings$/);
  await expect(page.getByRole("button", { name: "Весілля" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("switching the language keeps the requested service and the section", async ({
  page,
  isMobile,
}) => {
  await open(page, "/de?service=fpv-production#contact");
  await expect(page.locator("#projectType")).toHaveValue("drone-aerial");
  await expect
    .poll(() => belowHeader(page, "#contact [data-section-label]"))
    .toBeLessThan(60);
  await (await language(page, isMobile, "EN")).click();
  await expect(page).toHaveURL(/\/en\?service=fpv-production#contact$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#projectType")).toHaveValue("drone-aerial");
  await expect(page.locator("#message")).toHaveValue(/FPV Production/);
});

test("switching from a stale hash preserves the visible section and progress", async ({
  page,
  isMobile,
}) => {
  await open(page, "/de?service=fpv-production&ref=acceptance#contact");
  await expect(page.locator("#projectType")).toHaveValue("drone-aerial");
  // Release the intentional initial hash lock as a visitor would before scrolling away.
  await page.mouse.click(12, 110);
  const progress = () =>
    page.locator("#services").evaluate((el) => {
      const { top, height } = el.getBoundingClientRect();
      const header = document
        .querySelector("header")!
        .getBoundingClientRect().bottom;
      return (header + Math.min(100, innerHeight * 0.15) - top) / height;
    });
  await page.locator("#services").evaluate((el) => {
    const { top, height } = el.getBoundingClientRect();
    const header = document
      .querySelector("header")!
      .getBoundingClientRect().bottom;
    window.scrollTo(
      0,
      window.scrollY +
        top +
        height * 0.45 -
        header -
        Math.min(100, innerHeight * 0.15),
    );
  });
  await expect.poll(progress).toBeCloseTo(0.45, 1);
  await expect(page).toHaveURL(/#contact$/);
  const before = await progress();
  await (await language(page, isMobile, "EL")).click();
  await expect(page).toHaveURL(
    /\/el\?service=fpv-production&ref=acceptance#services$/,
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "el");
  await expect(page.locator("#projectType")).toHaveValue("drone-aerial");
  await expect.poll(progress).toBeCloseTo(before, 1);
});

test("without JavaScript the language links still name the same page", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/de/pricing");
  await expect(page.locator('header a[hreflang="el"]').first()).toHaveAttribute(
    "href",
    "/el/pricing",
  );
  await context.close();
});

test("a section link lands right below the header, past both pinned sections", async ({
  page,
  isMobile,
}) => {
  await open(page, "/de");
  if (isMobile) await page.locator("[aria-controls=mobile-menu]").click();
  const nav = isMobile
    ? page.locator("#mobile-menu")
    : page.getByRole("banner").getByRole("navigation");
  await nav.getByRole("link", { name: "Kontakt" }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect
    .poll(() => belowHeader(page, "#contact [data-section-label]"), {
      timeout: 10_000,
    })
    .toBeLessThan(60);
  expect(
    await belowHeader(page, "#contact [data-section-label]"),
  ).toBeGreaterThan(0);
  await expect(page.locator("#contact-form")).toBeFocused();
});

test("a deep link to a section is reached after a fresh load", async ({
  page,
}) => {
  await open(page, "/en#projects");
  await expect
    .poll(() => belowHeader(page, "#projects [data-section-label]"), {
      timeout: 10_000,
    })
    .toBeLessThan(60);
});

test("the skip link moves keyboard focus to the content", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "keyboard only");
  await open(page, "/de/pricing");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Zum Inhalt" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test.describe("mobile menu", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "below the xl breakpoint only");
  });

  test("opens, closes with Escape and returns the focus", async ({ page }) => {
    await open(page, "/de/about");
    const toggle = page.locator("[aria-controls=mobile-menu]");
    await toggle.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test("leads to another page", async ({ page }) => {
    await open(page, "/de");
    await page.locator("[aria-controls=mobile-menu]").click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Preise" })
      .click();
    await expect(page).toHaveURL(/\/de\/pricing$/);
  });
});

test("leaving the home page without a reload removes every pin and video", async ({
  page,
}) => {
  await open(page, "/de");
  const link = page.locator("#services a", { hasText: "Portfolio ansehen" });
  await link.first().scrollIntoViewIfNeeded();
  await link.first().click();
  await expect(page).toHaveURL(/\/de\/portfolio\?filter=social$/);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Social Media", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(page.locator("#contact form")).toBeAttached();
});

test("visiting the home page again without a reload does not keep the old page alive", async ({
  page,
  browserName,
}) => {
  // DOM node counts after a forced garbage collection need the Chrome DevTools Protocol.
  test.skip(browserName !== "chromium", "Chromium only (CDP)");
  test.setTimeout(90_000);
  await open(page, "/de#services");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const nodes = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    const { metrics } = await cdp.send("Performance.getMetrics");
    return metrics.find((m) => m.name === "Nodes")!.value;
  };
  const roundTrip = async () => {
    await page.locator('#services a[href*="portfolio"]').first().click();
    await expect(page).toHaveURL(/\/de\/portfolio/);
    await page.goBack();
    await expect(page).toHaveURL(/\/de#services$/);
    await expect(page.locator("#top video")).toHaveCount(1);
  };
  // The first trips fill caches that stay (the router keeps one page); only growth after that is a leak.
  for (let i = 0; i < 2; i++) await roundTrip();
  const settled = await nodes();
  for (let i = 0; i < 4; i++) await roundTrip();
  // Each kept home page is about 2,900 nodes (lib/video-manager.ts, releaseMediaQueries).
  expect(await nodes()).toBeLessThan(settled + 1000);
});

test("mobile process animations initialize near the section and respect reduced motion", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Mobile scroll scenes only");
  await open(page, "/de");
  const section = page.locator("#approach");
  await expect(section).not.toHaveAttribute("data-pj-ready", "");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-pj-ready", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(section).not.toHaveAttribute("data-pj-ready", "");
});
