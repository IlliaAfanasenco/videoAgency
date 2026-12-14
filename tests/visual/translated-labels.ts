import type { Page } from "@playwright/test";

/**
 * Labels translated on purpose after the reference screenshots were taken. The references stay as they are,
 * so before a comparison exactly these texts are put back to what they were; everything else on the page,
 * including its layout, is compared unchanged. A label that is not found fails the test.
 * How the translations themselves look is covered by tests/e2e/localization.spec.ts.
 *
 * VISUAL_RAW=1 skips this and shows the real difference.
 */
type Label = { in: string; now: string; was: string };

const footer = (
  legal: string,
  privacy: string,
  contact: string,
  copyright: string,
): Label[] =>
  [
    [legal, "Impressum"],
    [privacy, "Datenschutz"],
    [contact, "Kontakt"],
    [copyright, "All rights reserved."],
  ].map(([now, was]) => ({ in: "footer", now, was }));

const byLocale: Record<string, Label[]> = {
  de: footer("Impressum", "Datenschutz", "Kontakt", "Alle Rechte vorbehalten."),
  en: footer("Legal notice", "Privacy", "Contact", "All rights reserved."),
  uk: footer(
    "Правова інформація",
    "Конфіденційність",
    "Контакти",
    "Усі права захищено.",
  ),
  el: footer(
    "Νομικές πληροφορίες",
    "Απόρρητο",
    "Επικοινωνία",
    "Με επιφύλαξη παντός δικαιώματος.",
  ),
};
const scroll: Record<string, string> = {
  de: "Scrollen",
  en: "Scroll",
  uk: "Гортайте",
  el: "Κύλιση",
};

/** Home page terms unified after the references were taken (one word per concept, typographic apostrophe). */
const homeTerms: Record<string, Label[]> = {
  uk: [
    {
      in: "#top",
      now: "FRAME NO. 9 · КРЕАТИВНА АГЕНЦІЯ",
      was: "FRAME NO. 9 · КРЕАТИВНЕ АГЕНТСТВО",
    },
    {
      in: 'a.fixed[href="#contact"]',
      now: "Зв’язатися з нами",
      was: "Зв'язатися з нами",
    },
    {
      in: "form",
      now: "Надіслати запит без зобов’язань",
      was: "Надіслати запит без зобов'язань",
    },
  ],
  el: [
    ...["header", "#about", "#why"].map((scope) => ({
      in: scope,
      now: "Αίτημα έργου",
      was: "Ζητήστε project",
    })),
    { in: "#top", now: "Ξεκινήστε ένα έργο", was: "Ξεκινήστε ένα project" },
    {
      in: "#contact",
      now: "Το όραμά σας. Το επόμενο έργο μας.",
      was: "Το όραμά σας. Το επόμενο project μας.",
    },
    {
      in: "#about",
      now: "Η δέσμευσή μας: ποιότητα, αυθεντικότητα και δημιουργικότητα σε κάθε έργο.",
      was: "Η δέσμευσή μας: ποιότητα, αυθεντικότητα και δημιουργικότητα σε κάθε project.",
    },
  ],
};

function labelsOf(pathname: string): Label[] {
  const [, locale, page] = pathname.split("/");
  const labels = [...byLocale[locale]];
  if (!page) {
    labels.push({ in: "#top", now: scroll[locale], was: "Scroll" });
    labels.push(...(homeTerms[locale] ?? []));
  }
  if (page === "portfolio")
    labels.push(
      // Only the German portfolio has a reference.
      { in: "main [role=group]", now: "Tourismus", was: "Tourism" },
      { in: "main [role=group]", now: "Hochzeiten", was: "Weddings" },
      { in: "main [role=group]", now: "Fotografie", was: "Photography" },
    );
  return labels;
}

/** Puts the original wording back. Call after hydration, before the screenshot. */
export async function restoreOriginalLabels(page: Page) {
  if (process.env.VISUAL_RAW) return;
  const problems = await page.evaluate(
    (labels) => {
      const texts = (root: Element) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const found: Text[] = [];
        while (walker.nextNode()) found.push(walker.currentNode as Text);
        return found;
      };
      return labels.flatMap(({ in: scope, now, was }) => {
        const root = document.querySelector(scope);
        const hits = root
          ? texts(root).filter((n) => n.data.trim() === now)
          : [];
        if (hits.length !== 1) return [`${hits.length} x "${now}" in ${scope}`];
        hits[0].data = hits[0].data.replace(now, was);
        return [];
      });
    },
    labelsOf(new URL(page.url()).pathname),
  );
  if (problems.length)
    throw new Error(`Labels changed: ${problems.join(", ")}`);
}

/**
 * Contrast raised on purpose after the reference screenshots were taken (white at 50 % instead of 35-45 %,
 * about 5.3:1 on the page background). As with the labels, exactly these
 * elements get their old opacity back before a comparison; `VISUAL_RAW=1` shows the real difference.
 * `min`: how many must be found on every page (the footer and header are everywhere).
 */
const contrast: { selector: string; has?: string; was: string; min: number }[] =
  [
    { selector: "footer p", has: "mt-5", was: "text-white/45", min: 1 },
    { selector: "footer div", has: "border-t", was: "text-white/40", min: 1 },
    { selector: "footer p", has: "pl-12", was: "text-white/45", min: 1 },
    // Desktop language switch, the inactive languages (the mobile ones were at 50 % already).
    {
      selector: "header [role=group] a:not([aria-current])",
      has: "min-h-8",
      was: "text-white/40",
      min: 3,
    },
    { selector: "#contact p", has: "pl-12", was: "text-white/45", min: 0 },
    {
      selector: "#contact p",
      has: "tracking-[.2em]",
      was: "text-white/40",
      min: 0,
    },
    { selector: "form label span", was: "text-white/35", min: 0 },
    { selector: "main section p", has: "mt-2", was: "text-white/45", min: 0 },
    { selector: "article dl dt", was: "text-white/45", min: 0 },
  ];

/** Puts the original opacity back on the elements whose contrast was raised. Call before the screenshot. */
export async function restoreOriginalContrast(page: Page) {
  if (process.env.VISUAL_RAW) return;
  const problems = await page.evaluate((list) => {
    const NOW = "text-white/50";
    return list.flatMap(({ selector, has, was, min }) => {
      const hits = [...document.querySelectorAll(selector)].filter(
        (el) =>
          el.classList.contains(NOW) && (!has || el.classList.contains(has)),
      );
      hits.forEach((el) => el.classList.replace(NOW, was));
      return hits.length < min ? [`${hits.length} x ${selector}`] : [];
    });
  }, contrast);
  if (problems.length)
    throw new Error(`Contrast changes not found: ${problems.join(", ")}`);
}
