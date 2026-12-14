import { de, type Messages } from "@/messages/de";
import { en } from "@/messages/en";
import { uk } from "@/messages/uk";
import { el } from "@/messages/el";
import type { Locale, Localized } from "@/lib/locales";

// Holds every language: import it from server code only. Client components get the strings they
// show as props, and take types or the language list from lib/locales.
const dictionaries: Localized<Messages> = { de, en, uk, el };
export const getMessages = (locale: Locale) => dictionaries[locale];
