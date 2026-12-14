import type { Page, Request } from "@playwright/test";
import { test as base, expect } from "../fixtures";

/** An HTTP status or failed request that a test causes on purpose. */
type Expected =
  { path: string; status: number } | { path: string; failed: true };

const pathOf = (url: string) =>
  URL.canParse(url) ? new URL(url).pathname : url;

/** How Chromium, Firefox and WebKit name a request that the browser itself gave up on. */
const CANCELLED = /net::ERR_ABORTED|NS_BINDING_ABORTED|cancelled/i;

/**
 * Firefox's own diagnostics that say nothing about this site's health. Each is matched exactly and only
 * in Firefox; anything else Firefox reports still fails the test.
 *  - Playwright's injected scripts ("debugger eval code") measure the page while it is still loading.
 *  - Firefox classifies the test server (127.0.0.1, redirects without a click) as a bounce tracker.
 *  - The scroll-pinned sections (GSAP ScrollTrigger, the approved design) move elements on scroll, which
 *    Firefox points out as a possible problem for asynchronous panning. Not a malfunction.
 */
const FIREFOX_NOISE = [
  /^\[JavaScript Warning: "Layout was forced before the page was fully loaded\. .*\{file: "debugger eval code"/,
  /^\[JavaScript Warning: "“[^”]+” has been classified as a bounce tracker\./,
  /^\[JavaScript Warning: "This site appears to use a scroll-linked positioning effect\./,
];
/**
 * Firefox's note when no <source> of a film matches. Expected exactly when reduced motion is on (the hero
 * offers no file then, by design) or when a test made the film fail on purpose; judged at the end.
 */
const NO_FILM_SOURCE =
  /^\[JavaScript Warning: "All candidate resources failed to load\. Media load paused\."/;

/** Firefox's note when a script stops loading; healthy only if the page was left (judged at the end). */
const SCRIPT_STOPPED =
  /^\[JavaScript Warning: "Loading failed for the <script> with source “([^”]+)”\./;

/** WebKit does not call films "media", hence the second check. */
const isFilm = (r: Request) =>
  r.resourceType() === "media" || pathOf(r.url()).endsWith(".mp4");

/**
 * Every test ends by checking that nothing happened that should not on a healthy page: console errors and
 * warnings, uncaught exceptions, failed responses and failed requests. A test that provokes a failure announces exactly that one
 * with `expectFailure`: this path, this status. It covers the response and the browser's own console line
 * about it, nothing else, and it has to occur.
 */
export const test = base.extend<{
  expectFailure: (expected: Expected) => void;
}>({
  expectFailure: [
    async ({ page, javaScriptEnabled, browserName }, use) => {
      const problems: string[] = [];
      /** Per "no <source> matched" note: was reduced motion on when it came? */
      const noFilmSource: Promise<boolean | null>[] = [];
      /** Firefox's note about a script that stopped loading, by script URL. */
      const scriptStopped = new Map<string, string>();
      const announced: { expected: Expected; seen: boolean }[] = [];
      const isAnnounced = (
        url: string,
        what: { status: number } | "failed",
      ) => {
        const match = announced.find(
          ({ expected: e }) =>
            e.path === pathOf(url) &&
            (what === "failed"
              ? "failed" in e
              : "status" in e && e.status === what.status),
        );
        if (match) match.seen = true;
        return Boolean(match);
      };

      page.on("console", (m) => {
        if (m.type() !== "error" && m.type() !== "warning") return;
        // Chromium's own report of a failed load; the URL is the location of the message.
        const load =
          /^Failed to load resource: (?:the server responded with a status of (\d+)|net::ERR_FAILED)/.exec(
            m.text(),
          );
        const what = load?.[1] ? { status: Number(load[1]) } : "failed";
        if (load && isAnnounced(m.location().url, what)) return;
        if (browserName === "firefox") {
          if (FIREFOX_NOISE.some((r) => r.test(m.text()))) return;
          if (NO_FILM_SOURCE.test(m.text())) {
            noFilmSource.push(
              page
                .evaluate(
                  () => matchMedia("(prefers-reduced-motion: reduce)").matches,
                )
                .catch(() => null),
            );
            return;
          }
          // Judged at the end, like a cancelled request: fine if the page was left meanwhile.
          const script = SCRIPT_STOPPED.exec(m.text());
          if (script) {
            scriptStopped.set(script[1], `${m.type()}: ${m.text()}`);
            return;
          }
        }
        problems.push(`${m.type()}: ${m.text()} (${m.location().url})`);
      });
      page.on("pageerror", (e) => problems.push(`exception: ${e.message}`));
      page.on("response", (r) => {
        if (r.status() < 400 || isAnnounced(r.url(), { status: r.status() }))
          return;
        problems.push(`${r.status()}: ${r.url()}`);
      });
      // Browsers cancel requests themselves in two healthy cases: a film that is buffered, paused or removed,
      // and whatever is still loading when the visitor moves on to another page. Any other failure counts.
      let departures = 0;
      let path = "";
      // Between a navigation request and the commit of the new document, requests still come from the old
      // one (e.g. lazy images after a resize) and belong to the page being left.
      let leaving = false;
      const departuresBefore = new Map<Request, number>();
      const lastRequest = new Map<string, Request>();
      const cancelled: Request[] = [];
      page.on("request", (r) => {
        lastRequest.set(r.url(), r);
        if (r.isNavigationRequest() && r.frame() === page.mainFrame()) {
          departures++;
          leaving = true;
        }
        departuresBefore.set(
          r,
          leaving && !r.isNavigationRequest() ? departures - 1 : departures,
        );
      });
      page.on("framenavigated", (frame) => {
        if (frame !== page.mainFrame()) return;
        leaving = false;
        // Also fires for #anchors and ?filter=, which leave no page.
        if (path && path !== pathOf(frame.url())) departures++;
        path = pathOf(frame.url());
      });
      page.on("requestfailed", (r) => {
        if (r.isNavigationRequest() && r.frame() === page.mainFrame())
          leaving = false; // no new document is coming
        if (isAnnounced(r.url(), "failed")) return;
        // With JavaScript switched off, Chromium refuses every script request and calls it "csp".
        if (
          !javaScriptEnabled &&
          r.resourceType() === "script" &&
          r.failure()?.errorText === "csp"
        )
          return;
        const reason = r.failure()?.errorText ?? "";
        if (!CANCELLED.test(reason)) problems.push(`${reason}: ${r.url()}`);
        else if (!isFilm(r)) cancelled.push(r);
      });

      await use((expected) => void announced.push({ expected, seen: false }));
      const filmFailedOnPurpose = announced.some(
        (a) => a.seen && a.expected.path.endsWith(".mp4"),
      );
      for (const reducedMotion of await Promise.all(noFilmSource))
        if (!filmFailedOnPurpose && reducedMotion !== true)
          problems.push(
            "warning: no <source> of a film matched, without reduced motion",
          );
      for (const [url, text] of scriptStopped) {
        const r = lastRequest.get(url);
        if (!r || departuresBefore.get(r) === departures) problems.push(text);
      }
      // Judged only now: the cancellation can be reported before the navigation that caused it.
      for (const r of cancelled)
        if (departuresBefore.get(r) === departures)
          problems.push(`cancelled: ${r.url()}`);
      expect(problems, "unexpected problems on the page").toEqual([]);
      expect(
        announced.filter((a) => !a.seen).map((a) => a.expected),
        "announced failures that never happened",
      ).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const locales = ["de", "en", "uk", "el"] as const;

/**
 * Opens a page and waits until it is hydrated and the first-visit overlay is gone. `waitUntil` for tests
 * that hold a film on purpose: Firefox and WebKit then never fire `load`.
 */
export async function open(
  page: Page,
  url: string,
  waitUntil: "load" | "domcontentloaded" = "load",
) {
  await page.goto(url, { waitUntil });
  await expect(page.locator("html")).not.toHaveClass(/f9-loading/, {
    timeout: 15_000,
  });
  // React attaches its props to hydrated elements.
  await page.waitForFunction(() => {
    const el = document.querySelector("header button");
    return el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  });
}

/** Distance from the bottom of the fixed header to the top of an element. */
export const belowHeader = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const header = document.querySelector("header")!.getBoundingClientRect();
    return (
      document.querySelector(s)!.getBoundingClientRect().top - header.bottom
    );
  }, selector);

export const videoRequests = (page: Page) => {
  const urls: string[] = [];
  page.on("request", (r) => {
    if (/\.mp4/.test(r.url())) urls.push(new URL(r.url()).pathname);
  });
  return urls;
};
