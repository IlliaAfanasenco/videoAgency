import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import {
  restoreOriginalContrast,
  restoreOriginalLabels,
} from "./translated-labels";

const stylePath = path.join(__dirname, "freeze.css");
const shot = {
  stylePath,
  animations: "disabled",
  // Absolute, not a share: on a 15 000 px tall page even 0.05 % would hide a whole changed label.
  maxDiffPixels: 0,
  timeout: 30_000,
} as const;

/** Scrolls through the page so every lazy image is requested, waits for all of them, returns to the top. */
async function loadEverything(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.75;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    // Off-screen rails keep their lazy images pending; only images with a box count.
    const images = [...document.images].filter(
      (i) => i.getClientRects().length,
    );
    images.forEach((i) => (i.loading = "eager"));
    await Promise.all(images.map((i) => i.decode().catch(() => {})));
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForTimeout(400);
}

/** Waits until the page has not moved for half a second. */
async function scrollingEnds(page: Page) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const before = last;
        last = await page.evaluate(() => window.scrollY);
        return last === before;
      },
      { intervals: [500] },
    )
    .toBe(true);
}

test.describe("full pages, reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  const pages = [
    ["home-de", "/de"],
    ["home-en", "/en"],
    ["home-uk", "/uk"],
    ["home-el", "/el"],
    ["about", "/de/about"],
    ["portfolio", "/de/portfolio"],
    ["portfolio-aerial", "/de/portfolio?filter=aerial"],
    ["pricing", "/de/pricing"],
    ["impressum", "/de/impressum"],
    ["datenschutz", "/de/datenschutz"],
  ] as const;

  for (const [name, url] of pages)
    test(name, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator("html")).not.toHaveClass(/f9-loading/);
      await loadEverything(page);
      await restoreOriginalLabels(page);
      await restoreOriginalContrast(page);
      await expect(page).toHaveScreenshot(`${name}.png`, {
        ...shot,
        fullPage: true,
      });
    });
});

test.describe("home, animations on", () => {
  // Absolute scroll targets: section start plus a share of the viewport (pins add scroll distance).
  const stops = [
    ["hero", "#top", 0],
    ["hero-flight", "#top", 0.6],
    ["services", "#services", 0],
    ["work", "#projects", 0],
    ["showcase", "[data-showcase]", -0.4],
    ["process-start", "#approach", 0.2],
    ["process-middle", "#approach", 1.1],
    ["process-end", "#approach", 1.9],
    ["why", "#why", 0],
    ["contact", "#contact", 0],
  ] as const;

  for (const [name, selector, share] of stops)
    test(name, async ({ page, isMobile }) => {
      await page.goto("/de");
      await expect(page.locator("html")).not.toHaveClass(/f9-loading/, {
        timeout: 15_000,
      });
      // Not for the hero: scrolling its pin away and back leaves the text layer on a half pixel now and
      // then (on the original site too), and it needs no lazy image.
      if (selector !== "#top") await loadEverything(page);
      await page.waitForTimeout(1200);
      await page.evaluate(
        ([sel, s]) => {
          const el = document.querySelector(sel)!;
          const top =
            sel === "#top" ? 0 : el.getBoundingClientRect().top + scrollY;
          window.scrollTo(0, Math.max(0, top + s * innerHeight));
        },
        [selector, share] as const,
      );
      await page.waitForTimeout(3000); // scrubbed timelines and reveals settle
      await restoreOriginalLabels(page);
      await restoreOriginalContrast(page);
      await expect(page).toHaveScreenshot(`motion-${name}.png`, {
        ...shot,
        // Animations come to rest on slightly different sub-pixels from run to run, on the original site
        // too. Worst are the thin scaled lines of the mobile storyboard.
        maxDiffPixels: isMobile && name === "process-start" ? 400 : 150,
      });
    });
});

test.describe("interactive states", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("pricing row open", async ({ page }) => {
    await page.goto("/de/pricing");
    await page
      .locator("button[aria-controls$='-panel'], main button[aria-expanded]")
      .first()
      .click();
    await restoreOriginalLabels(page);
    await restoreOriginalContrast(page);
    await expect(page).toHaveScreenshot("pricing-open.png", shot);
  });

  test("contact form errors", async ({ page }) => {
    await page.goto("/de");
    await loadEverything(page);
    await page.locator("form button[type=submit]").click();
    await expect(page.locator("#name-error")).toBeVisible();
    await scrollingEnds(page); // the fixed header is part of this picture
    await restoreOriginalLabels(page);
    await restoreOriginalContrast(page);
    await expect(page.locator("form")).toHaveScreenshot(
      "form-errors.png",
      shot,
    );
  });

  test("mobile menu", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the menu only exists below the xl breakpoint");
    await page.goto("/de/about");
    await page.locator("button[aria-controls=mobile-menu]").click();
    await page.waitForTimeout(300);
    await restoreOriginalLabels(page);
    await restoreOriginalContrast(page);
    await expect(page).toHaveScreenshot("mobile-menu.png", shot);
  });
});
