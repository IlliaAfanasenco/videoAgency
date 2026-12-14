import {
  formatPriceText,
  getPricingCategories,
  itemName,
  type Price,
  type PriceLabels,
  type PricingCategory,
} from "@/data/services-pricing";
import { contactHref } from "@/lib/contact-link";
import type { ProjectTypeId } from "@/lib/contact-schema";
import type { Locale } from "@/lib/locales";

/** One row of the price list, in one language, every price already formatted. */
export type PricingRow = {
  id: string;
  anchor: string;
  number: string;
  title: string;
  startPrice: string;
  note?: string;
  /** `price` is empty when the package has no confirmed price. */
  packages: { id: string; name: string; price: string; href: string }[];
};

const lowest = (c: PricingCategory): Price =>
  c.items.reduce<Price>(
    (best, { price }) => {
      if (price.kind !== "from") return best;
      return best.kind === "from" && best.amount <= price.amount ? best : price;
    },
    { kind: "request" },
  );

export const getPricingRows = (
  locale: Locale,
  labels: PriceLabels,
): PricingRow[] =>
  getPricingCategories().map((c) => ({
    id: c.id,
    anchor: c.anchor,
    number: c.number,
    title: c.title[locale],
    startPrice: formatPriceText(lowest(c), locale, labels),
    note: c.note?.[locale],
    packages: c.items
      .filter((i) => i.price.kind !== "request" || c.items.length === 1)
      .map((i) => ({
        id: i.id,
        name: itemName(i, locale),
        price:
          i.price.kind === "request"
            ? ""
            : formatPriceText(i.price, locale, labels),
        href: contactHref(locale, i.id),
      })),
  }));

/** What the contact form preselects for `?service=<package id>`. */
export type ContactPrefill = Record<
  string,
  { projectType: ProjectTypeId; message: string }
>;

export const getContactPrefill = (
  locale: Locale,
  requestPrefix: string,
): ContactPrefill =>
  Object.fromEntries(
    getPricingCategories().flatMap((c) =>
      c.items.map((i) => [
        i.id,
        {
          projectType: c.projectType,
          message: `${requestPrefix}: ${itemName(i, locale)}\n`,
        },
      ]),
    ),
  );
