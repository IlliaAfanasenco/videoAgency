import { open, test } from "./helpers";

// Guards the guard in helpers.ts. A request that fails without being announced has to fail the test.
for (const code of ["failed", "aborted", "connectionreset"] as const)
  test(`a picture that does not load is noticed (${code})`, async ({
    page,
  }) => {
    test.fail();
    await page.route("**/brand/**", (route) => route.abort(code));
    await open(page, "/de/about");
  });

test("downloads cancelled by leaving the page are no problem", async ({
  page,
}) => {
  await page.route(/\/covers\//, () => {}); // never answered
  await page.goto("/de/portfolio", { waitUntil: "commit" });
  await page.waitForRequest(/\/covers\//);
  await page.goto("/de/pricing");
});
