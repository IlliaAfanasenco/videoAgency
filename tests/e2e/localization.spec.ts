import { de } from "../../messages/de";
import { el } from "../../messages/el";
import { en } from "../../messages/en";
import { uk } from "../../messages/uk";
import { expect, locales, open, test } from "./helpers";

const messages = { de, en, uk, el };

for (const locale of locales) {
  const t = messages[locale];

  test(`${locale}: interface labels are in the language of the page`, async ({
    page,
  }) => {
    await open(page, `/${locale}`);
    const footer = page.getByRole("contentinfo");
    for (const [name, href] of [
      [t.footer.legal, `/${locale}/impressum`],
      [t.footer.privacy, `/${locale}/datenschutz`],
      [t.footer.contact, `/${locale}#contact`],
    ])
      await expect(
        footer.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", href);
    await expect(footer.getByText(t.footer.copyright)).toBeVisible();
    await expect(
      footer.getByText(t.about.title, { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator("#top").getByRole("link", { name: t.hero.scroll }),
    ).toBeVisible();
    await expect(page.locator("#f9-preloader")).toHaveAttribute(
      "aria-label",
      t.preloader,
    );

    await open(page, `/${locale}/portfolio`);
    const filters = page.getByRole("group", { name: t.work.gallery.filters });
    await expect(filters.getByRole("button")).toHaveText(
      Object.values(t.portfolio.filters),
    );
  });

  test(`${locale}: the labels fit`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of ["", "/portfolio"])
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await open(page, `/${locale}${path}`);
        const at = `${path || "home"} at ${width}px`;
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
          `horizontal overflow, ${at}`,
        ).toBeLessThanOrEqual(0);

        // One line each, inside the viewport (the filter row scrolls sideways on phones).
        const broken = await page
          .locator('footer a, a[href="#services"], [role=group] button')
          .evaluateAll((all) =>
            all
              .filter(
                (e) => e.getClientRects().length && !e.querySelector("img"),
              )
              .filter((e) => {
                const text = document.createRange();
                text.selectNodeContents(e);
                const box = e.getBoundingClientRect();
                const inner = text.getBoundingClientRect();
                const wide =
                  !e.closest("[role=group]") &&
                  (box.right > innerWidth || box.left < 0);
                return (
                  wide ||
                  inner.right > box.right + 1 ||
                  (e.closest("[role=group]") && inner.height > 24)
                );
              })
              .map((e) => e.textContent),
          );
        expect(broken, at).toEqual([]);
      }
  });

  test(`${locale}: native project types fit a small phone`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, `/${locale}#contact`);
    const overflow = await page
      .locator("#projectType")
      .evaluate(async (select) => {
        await document.fonts.ready;
        const style = getComputedStyle(select);
        const canvas = document.createElement("canvas").getContext("2d")!;
        canvas.font = `${style.fontSize} ${style.fontFamily}`;
        const available =
          select.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight) -
          16;
        return [...select.querySelectorAll("option")]
          .filter(
            (option) =>
              canvas.measureText(option.textContent).width > available,
          )
          .map((option) => option.textContent);
      });
    expect(overflow).toEqual([]);
  });

  test(`${locale}: the preloader label fits a small phone`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    // Hold the overlay: its text is only there while the hero loads.
    await page.goto(`/${locale}`, { waitUntil: "commit" });
    const label = page.locator(".f9-pre__text");
    await label.waitFor({ state: "attached" });
    const box = await label.evaluate((e) => {
      document.documentElement.classList.add("f9-loading");
      const text = document.createRange();
      text.selectNodeContents(e);
      const { left, right } = text.getBoundingClientRect();
      return { left, right };
    });
    expect(box.right).toBeGreaterThan(box.left);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(320);
  });
}
