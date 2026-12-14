import { expect, open, test, videoRequests } from "./helpers";

test("filters change the list and the address", async ({ page }) => {
  await open(page, "/de/portfolio");
  const cards = page.locator("main article");
  const total = await cards.count();
  await page.getByRole("button", { name: "Hochzeiten" }).click();
  await expect(page).toHaveURL(/filter=weddings$/);
  expect(await cards.count()).toBeLessThan(total);
  await page.getByRole("button", { name: "Alle Projekte" }).click();
  await expect(page).toHaveURL(/portfolio$/);
  await expect(cards).toHaveCount(total);
});

test("certificates belong to the aerial filter", async ({ page }) => {
  await open(page, "/de/portfolio?filter=aerial");
  const title = page.getByRole("heading", {
    name: "Zertifiziert. Genehmigt. Professionell.",
  });
  await expect(title).toBeVisible();
  await page.getByRole("button", { name: "Tourismus" }).click();
  await expect(title).toBeHidden();
});

test("an unknown filter shows everything", async ({ page }) => {
  await open(page, "/de/portfolio?filter=nonsense");
  await expect(
    page.getByRole("button", { name: "Alle Projekte" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a film loads on demand, plays alone and gives the focus back", async ({
  page,
}) => {
  const requested = videoRequests(page);
  await open(page, "/de/portfolio");
  const play = page.getByRole("button", { name: /^Video ansehen/ });
  const first = await play.nth(0).getAttribute("aria-label");
  const second = await play.nth(1).getAttribute("aria-label");
  expect(requested).toEqual([]);

  await page.getByRole("button", { name: first! }).click();
  const video = page.locator("video");
  await expect(video).toHaveCount(1);
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await expect(video).toBeFocused();
  expect(new Set(requested).size).toBe(1);

  await page.getByRole("button", { name: second! }).click();
  await expect(video).toHaveCount(1);
  await expect(page.getByRole("button", { name: first! })).toBeVisible();

  await page.getByRole("button", { name: "Schließen" }).last().click();
  await expect(video).toHaveCount(0);
  await expect(page.getByRole("button", { name: second! })).toBeFocused();
});

test("photo projects step through their pictures", async ({ page }) => {
  await open(page, "/de/portfolio?filter=photography");
  const card = page.locator("article", { hasText: "Ballondekoration" });
  await card.getByRole("button", { name: "Weiter" }).click();
  await expect(card.getByText("02 / 04")).toBeVisible();
  await card.getByRole("button", { name: "Zurück" }).click();
  await card.getByRole("button", { name: "Zurück" }).click();
  await expect(card.getByText("04 / 04")).toBeVisible();
});

test("a price leads to a prepared enquiry", async ({ page }) => {
  await open(page, "/de/pricing");
  await page
    .getByRole("button", { name: /Drohnen- und Luftaufnahmen/ })
    .click();
  await page
    .locator("li", { hasText: "FPV-Aufnahmen" })
    .last()
    .getByRole("link", { name: "Angebot anfordern" })
    .click();
  await expect(page).toHaveURL(/service=fpv-production#contact$/);
  await expect(page.locator("#projectType")).toHaveValue("drone-aerial");
  await expect(page.locator("#message")).toHaveValue(
    "Anfrage zur Leistung: FPV-Aufnahmen\n",
  );
});
