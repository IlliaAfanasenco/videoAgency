import { expect, open, test, videoRequests } from "./helpers";

test("the hero film plays and only this device's file is requested", async ({
  page,
  isMobile,
}) => {
  const requested = videoRequests(page);
  await open(page, "/de");
  const hero = page.locator("#top video");
  await expect(hero).toHaveAttribute("data-shown", "1");
  await expect
    .poll(() => hero.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  // The hero owns the first viewport. Scrolling brings the previews into range.
  expect(requested.filter((url) => !url.includes("hero-loop"))).toEqual([]);
  const heroFiles = requested.filter((u) => u.includes("hero-loop"));
  expect([...new Set(heroFiles)]).toEqual([
    isMobile
      ? "/videos/hero-loop-mobile.mp4"
      : "/videos/hero-loop-desktop-1080p-crf25.mp4",
  ]);
});

test("previews play on screen only, never more than three at once", async ({
  page,
  isMobile,
  browserName,
}) => {
  await open(page, "/de");
  await page.locator("#services").scrollIntoViewIfNeeded();
  // Playwright cannot send wheel events to mobile WebKit; a touch device scrolls the page instead.
  if (isMobile && browserName === "webkit")
    await page.evaluate(() => window.scrollBy(0, 300));
  else await page.mouse.wheel(0, 300);
  const playing = () =>
    page
      .locator("#services video")
      .evaluateAll(
        (all) => all.filter((v) => !(v as HTMLVideoElement).paused).length,
      );
  await expect.poll(playing, { timeout: 15_000 }).toBeGreaterThan(0);
  expect(await playing()).toBeLessThanOrEqual(3);
  // Repeated: a smooth scroll still in progress would carry the page back down.
  await expect
    .poll(async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      return playing();
    })
    .toBe(0);
});

test("reduced motion: no film is downloaded or played", async ({ page }) => {
  const requested = videoRequests(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/de");
  for (const id of ["services", "about", "approach", "contact"])
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(requested).toEqual([]);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);

  // Turning the setting off starts the hero film without a reload.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect
    .poll(() =>
      page
        .locator("#top video")
        .evaluate((v: HTMLVideoElement) => v.currentTime),
    )
    .toBeGreaterThan(0);
});

test("a hero film that cannot load leaves the poster and unlocks the page", async ({
  page,
  isMobile,
  expectFailure,
}) => {
  // A phone tries its own file first, then the next <source>.
  for (const file of [
    ...(isMobile ? ["hero-loop-mobile.mp4"] : []),
    "hero-loop-desktop-1080p-crf25.mp4",
  ])
    expectFailure({ path: `/videos/${file}`, failed: true });
  await page.route(/hero-loop.*\.mp4/, (route) => route.abort());
  await open(page, "/de");
  await expect(page.locator("[data-hero-poster]")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/f9-/);
});

test("switching reduced motion on pauses the hero film, off resumes it", async ({
  page,
  isMobile,
  browserName,
}) => {
  await open(page, "/de");
  const hero = page.locator("#top video");
  const paused = () => hero.evaluate((v: HTMLVideoElement) => v.paused);
  // Linux WebKit (WPE + GStreamer) blocks for ~10 s inside pause() of the portrait phone films; a plain
  // <video> outside this site does the same, Firefox and Chromium take ~1 ms. Not Safari's media stack:
  // check on a real iPhone.
  const timeout = isMobile && browserName === "webkit" ? 25_000 : 5_000;
  await expect.poll(paused).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(paused, { timeout }).toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(paused, { timeout }).toBe(false);
});

test("leaving the page cancels the hero's pending frame callbacks", async ({
  page,
}) => {
  // Frames never arrive, so everything the hero asked for is still pending when the page is left.
  await page.addInitScript(() => {
    const pending = new Set<number>();
    let id = 0;
    Object.assign(window, { pendingVideoFrames: pending });
    HTMLVideoElement.prototype.requestVideoFrameCallback = () => {
      pending.add(++id);
      return id;
    };
    HTMLVideoElement.prototype.cancelVideoFrameCallback = (n) =>
      void pending.delete(n);
  });
  const pending = () =>
    page.evaluate(
      () =>
        (window as unknown as { pendingVideoFrames: Set<number> })
          .pendingVideoFrames.size,
    );
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/hero-loop.*\.mp4/, async (route) => {
    await held;
    await route.abort();
  });
  // The held film keeps `load` from firing in Firefox and WebKit.
  await open(page, "/de", "domcontentloaded");
  expect(await pending()).toBe(1);
  await page
    .locator("#services a", { hasText: "Portfolio ansehen" })
    .first()
    .click();
  await expect(page).toHaveURL(/\/de\/portfolio/);
  await expect(page.locator("video")).toHaveCount(0);
  expect(await pending()).toBe(0); // same document: the link does not reload
  release();
});
