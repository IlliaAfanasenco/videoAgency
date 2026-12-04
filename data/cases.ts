import { intlLocales, type Locale } from "@/lib/i18n";
import type { ServiceId } from "@/data/services";

type Localized<T> = Record<Locale, T>;

/**
 * CASE STUDIES.
 *
 * Two kinds of entries:
 *  - `mock: true`: FICTIONAL examples (names, places, prices) that only demonstrate the format. The UI
 *    labels them "Example project". They are not client work.
 *  - real projects: omit `mock`, fill only what is confirmed. Every content field except the ones
 *    marked required is optional and its section simply does not render when missing.
 *
 * `published: false` keeps an entry out of the site (cards, routes, sitemap) until it is complete.
 * To go live with a real project: add the real media, fill the confirmed fields, remove `published: false`.
 * NEVER add invented results, numbers, prices or testimonials.
 */
export type CaseStudy = {
  slug: string;
  /** Fictional demo entry. Rendered with an "Example project" label; never as a client claim. */
  mock?: boolean;
  /** Defaults to true. Set to false while material is missing. */
  published?: boolean;
  /** One or more service categories (drives filtering and labels). */
  services: ServiceId[];
  title: string;
  /** Client / business name if it may be shown. */
  client?: string;
  location?: Localized<string>;
  /** Short sentence for cards. */
  summary?: Localized<string>;
  /** Longer intro for the detail hero. */
  intro?: Localized<string>;
  /** Kind of work, e.g. "Social media content". */
  type?: Localized<string>;
  /** Task / brief. */
  goal?: Localized<string>;
  /** What was done. */
  created?: Localized<string>;
  /** Concrete deliverables. */
  deliverables?: Localized<string[]>;
  /** Confirmed results only (no invented metrics). */
  results?: Localized<string[]>;
  timeline?: Localized<string>;
  /** Mock cases only. Real cases must not show invented prices. */
  priceFrom?: number;
  priceRange?: [number, number];
  /** Cover image (card + detail hero). Required to publish. */
  image?: string;
  /** CSS object-position for the cover. */
  focus?: string;
  /** Selected frames / photos. */
  gallery?: string[];
  /** Optional preview video. */
  video?: string;
};

export type PublishedCase = CaseStudy & { image: string };

export const sample = (c: Omit<CaseStudy, "mock"> & { image: string }): CaseStudy => ({
  ...c,
  mock: true,
});

export const cases: CaseStudy[] = [
  /**
   * REAL PROJECT, material pending. work for a medical practice.
   * Fill in photos/videos, brief, delivered services and results when the client provides them,
   * then delete `published: false`. Do not publish with placeholders.
   */
  {
    slug: "allgemeinpraxis-meckenbeuren",
    published: false,
    services: ["social-media-strategy"],
    title: "Allgemeinpraxis — Meckenbeuren",
    client: "Allgemeinpraxis Meckenbeuren",
    location: {
      de: "Meckenbeuren",
      en: "Meckenbeuren",
      uk: "Меккенбойрен",
      el: "Μέκενμπόιρεν",
    },
    // summary, intro, type, goal, created, deliverables, results, timeline, image, gallery, video: pending
  },
];

const isPublished = (c: CaseStudy): c is PublishedCase =>
  c.published !== false && !!c.image;

/** Cases visible on the site. */
export const getCases = (): PublishedCase[] => cases.filter(isPublished);
export const getCase = (slug: string) =>
  getCases().find((c) => c.slug === slug);
/** Entries still waiting for material (for the content checklist). */
export const getPendingCases = () => cases.filter((c) => !isPublished(c));

export const formatPrice = (amount: number, locale: Locale) =>
  `${new Intl.NumberFormat(intlLocales[locale]).format(amount)} €`;
