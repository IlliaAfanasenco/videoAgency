import { test as base, expect } from "@playwright/test";

/**
 * True when Playwright started the server itself (playwright.config.ts), which it does with blank mail
 * settings. Any other server, i.e. BASE_URL, may be a real site.
 */
export const controlledServer = !process.env.BASE_URL;

/**
 * Base of every browser test. No page can reach the contact endpoint: the request is aborted, which also
 * fails tests that watch for problems. A test that mocks the endpoint (page.route) takes precedence; one
 * that needs the real endpoint opts in with `realContactEndpoint`, which is honoured on the controlled
 * server only.
 */
export const test = base.extend<{
  realContactEndpoint: boolean;
  contactGuard: void;
}>({
  realContactEndpoint: [false, { option: true }],
  contactGuard: [
    async ({ context, realContactEndpoint }, use) => {
      if (!(realContactEndpoint && controlledServer))
        await context.route("**/api/contact**", (route) => route.abort());
      await use();
    },
    { auto: true },
  ],
});
export { expect };
