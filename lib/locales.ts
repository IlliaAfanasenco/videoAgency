// Language list without the dictionaries, so client components can import it for free.
export const locales = ["de", "en", "uk", "el"] as const;
export type Locale = (typeof locales)[number];
export type Localized<T> = Record<Locale, T>;
export const defaultLocale: Locale = "de";
export const isLocale = (value: string): value is Locale =>
  locales.some((locale) => locale === value);
/** BCP 47 / Open Graph locale per language. */
export const ogLocales: Localized<string> = {
  de: "de_DE",
  en: "en_GB",
  uk: "uk_UA",
  el: "el_GR",
};
/** Intl formatting locale per language. */
export const intlLocales: Localized<string> = {
  de: "de-DE",
  en: "en-GB",
  uk: "uk-UA",
  el: "el-GR",
};
