import type { Locale } from "@/lib/i18n";

/** The one target every contact CTA points to (the #contact section, which holds the form). */
export const CONTACT_HASH = "#contact";

/** Localized home page + contact anchor; optionally preselects a priced service in the form. */
export const contactHref = (locale: Locale, serviceId?: string) =>
  `/${locale}${serviceId ? `?service=${encodeURIComponent(serviceId)}` : ""}${CONTACT_HASH}`;
