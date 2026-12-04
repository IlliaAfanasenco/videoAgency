import type { Locale } from "@/lib/i18n";
import { intlLocales } from "@/lib/i18n";
import type { ProjectTypeId } from "@/lib/contact-schema";

type Localized<T> = Record<Locale, T>;

/**
 * SERVICES & PRICING: the single source of truth for the /pricing page and for the
 * "Request a Project" prefill of the contact form.
 *
 * To change a price, a name or a description, edit ONLY this file. Everything here is plain,
 * serialisable data (no JSX), so it can later be replaced by a CMS fetch: keep the shapes of
 * `PricingCategory` / `PricingItem` and make `getPricingCategories()` load them.
 *
 * Prices are client-provided STARTING prices in EUR. Package contents are not defined, so
 * descriptions stay general on purpose: do not add counts, hours or guaranteed results.
 * UI strings (labels such as "From", "/ month", "On request") live in messages/*.ts under `pricing`.
 */
export type Price =
  /** Fixed starting price in EUR; `per: "month"` for monthly plans. */
  | { kind: "from"; amount: number; per?: "month" }
  /** Percentage surcharge, shown as "+min–max%". Never converted to a fixed amount. */
  | { kind: "surcharge"; minPercent: number; maxPercent: number }
  /** Priced individually. */
  | { kind: "request" };

export type PricingItem = {
  /** Stable id: used in the `?service=` link to the contact form. Never reuse or rename lightly. */
  id: string;
  /** Brand-style English name (same in all languages) or a localized name. */
  name: string | Localized<string>;
  description: Localized<string>;
  price: Price;
};

export type PricingCategory = {
  id: string;
  /** Anchor id on the page (#id). */
  anchor: string;
  /** Printed index, "01" … "08". */
  number: string;
  title: Localized<string>;
  /** Closest option of the existing contact-form "project type" select. */
  projectType: ProjectTypeId;
  /** Optional prominent note shown under the category title. */
  note?: Localized<string>;
  items: PricingItem[];
};

export const itemName = (item: PricingItem, locale: Locale) =>
  typeof item.name === "string" ? item.name : item.name[locale];

const same = (s: string): Localized<string> => ({ de: s, en: s, uk: s, el: s });

const from = (amount: number, per?: "month"): Price => ({
  kind: "from",
  amount,
  ...(per ? { per } : {}),
});

export const pricingCategories: PricingCategory[] = [
  {
    id: "social-management",
    anchor: "social-media-management",
    number: "01",
    title: { ...same("Social Media & Strategy"), de: "Social Media & Strategie" },
    projectType: "social-media-strategy",
    note: {
      en: "Social Media Management does not automatically include photo and video production.",
      de: "Social Media Management beinhaltet nicht automatisch Foto- und Videoproduktion.",
      uk: "Ведення соцмереж автоматично не включає фото- та відеозйомку.",
      el: "Η διαχείριση social media δεν περιλαμβάνει αυτόματα φωτογράφιση και παραγωγή βίντεο.",
    },
    items: [
      {
        id: "smm-basic",
        name: "Basic",
        price: from(490, "month"),
        description: {
          en: "A solid foundation for a regular presence on your social channels.",
          de: "Eine solide Grundlage für einen regelmäßigen Auftritt auf deinen Social-Kanälen.",
          uk: "Надійна основа для регулярної присутності у ваших соцмережах.",
          el: "Μια σταθερή βάση για τακτική παρουσία στα κανάλια social media σας.",
        },
      },
      {
        id: "smm-growth",
        name: "Growth",
        price: from(990, "month"),
        description: {
          en: "For brands that want to develop their channels more actively.",
          de: "Für Marken, die ihre Kanäle aktiver weiterentwickeln möchten.",
          uk: "Для брендів, які хочуть активніше розвивати свої канали.",
          el: "Για brands που θέλουν να αναπτύξουν πιο ενεργά τα κανάλια τους.",
        },
      },
      {
        id: "smm-premium",
        name: "Premium",
        price: from(1790, "month"),
        description: {
          en: "Comprehensive, hands-on support for your social media presence.",
          de: "Umfassende, persönliche Betreuung deines Social-Media-Auftritts.",
          uk: "Комплексний і персональний супровід вашої присутності в соцмережах.",
          el: "Ολοκληρωμένη, προσωπική υποστήριξη της παρουσίας σας στα social media.",
        },
      },
    ],
  },
  {
    id: "social-content",
    anchor: "social-media-content",
    number: "02",
    title: same("Content Creation"),
    projectType: "content-creation",
    items: [
      {
        id: "social-media-content-session",
        name: "Social Media Content Session",
        price: from(690),
        description: {
          en: "A focused shoot for fresh social media content, tailored to your brand.",
          de: "Ein fokussierter Dreh für frische Social-Media-Inhalte, abgestimmt auf deine Marke.",
          uk: "Цілеспрямована зйомка свіжого контенту для соцмереж, створена під ваш бренд.",
          el: "Στοχευμένο γύρισμα για φρέσκο περιεχόμενο social media, προσαρμοσμένο στο brand σας.",
        },
      },
      {
        id: "content-day",
        name: "Content Day",
        price: from(1290),
        description: {
          en: "A full day of shooting to build up content for your channels.",
          de: "Ein ganzer Drehtag, um Inhalte für deine Kanäle aufzubauen.",
          uk: "Повний день зйомки для наповнення ваших каналів контентом.",
          el: "Μια ολόκληρη μέρα γυρίσματος για το περιεχόμενο των καναλιών σας.",
        },
      },
      {
        id: "monthly-content-production",
        name: "Monthly Content Production",
        price: from(1490, "month"),
        description: {
          en: "Ongoing content production for a consistent presence, month after month.",
          de: "Laufende Content-Produktion für einen konstanten Auftritt, Monat für Monat.",
          uk: "Регулярне створення контенту для послідовної присутності, місяць за місяцем.",
          el: "Συνεχής παραγωγή περιεχομένου για σταθερή παρουσία, μήνα με τον μήνα.",
        },
      },
      {
        id: "full-content-campaign",
        name: "Full Content Campaign",
        price: from(2490),
        description: {
          en: "A complete content campaign, from the idea to the finished visuals.",
          de: "Eine komplette Content-Kampagne, von der Idee bis zu den fertigen Visuals.",
          uk: "Повноцінна контент-кампанія: від ідеї до готових візуальних матеріалів.",
          el: "Μια ολοκληρωμένη καμπάνια περιεχομένου, από την ιδέα έως το τελικό οπτικό υλικό.",
        },
      },
    ],
  },
  {
    id: "fpv-drone",
    anchor: "fpv-drone-cinematography",
    number: "03",
    title: same("Drone & Aerial Production"),
    projectType: "drone-aerial",
    items: [
      {
        id: "drone-footage",
        name: "Drone Footage",
        price: from(350),
        description: {
          en: "Professional aerial footage for your project.",
          de: "Professionelles Luftbildmaterial für dein Projekt.",
          uk: "Професійні аерозйомки для вашого проєкту.",
          el: "Επαγγελματικό εναέριο υλικό για το έργο σας.",
        },
      },
      {
        id: "fpv-production",
        name: "FPV Production",
        price: from(590),
        description: {
          en: "Dynamic FPV flights for immersive perspectives.",
          de: "Dynamische FPV-Flüge für immersive Perspektiven.",
          uk: "Динамічні FPV-польоти для захопливих ракурсів.",
          el: "Δυναμικές πτήσεις FPV για καθηλωτικές προοπτικές.",
        },
      },
      {
        id: "cinematic-aerial-production",
        name: "Cinematic Aerial Production",
        price: from(990),
        description: {
          en: "Aerial production with a cinematic, story-driven approach.",
          de: "Luftaufnahmen-Produktion mit cineastischem, erzählerischem Ansatz.",
          uk: "Аеровиробництво з кінематографічним, сюжетним підходом.",
          el: "Εναέρια παραγωγή με κινηματογραφική, αφηγηματική προσέγγιση.",
        },
      },
    ],
  },
  {
    id: "photography",
    anchor: "photography",
    number: "04",
    title: { ...same("Photography"), de: "Fotografie", uk: "Фотографія", el: "Φωτογραφία" },
    projectType: "photo-video",
    items: [
      {
        id: "portrait-photography",
        name: "Portrait Photography",
        price: from(190),
        description: {
          en: "Portraits with a natural, authentic look.",
          de: "Porträts mit natürlichem, authentischem Look.",
          uk: "Портрети з природним, автентичним виглядом.",
          el: "Πορτρέτα με φυσικό, αυθεντικό αποτέλεσμα.",
        },
      },
      {
        id: "business-corporate-photography",
        name: "Business & Corporate Photography",
        price: from(290),
        description: {
          en: "Professional photography for companies, teams and business profiles.",
          de: "Professionelle Fotografie für Unternehmen, Teams und Business-Profile.",
          uk: "Професійна фотографія для компаній, команд і бізнес-профілів.",
          el: "Επαγγελματική φωτογραφία για εταιρείες, ομάδες και επαγγελματικά προφίλ.",
        },
      },
      {
        id: "brand-lifestyle-photography",
        name: "Brand & Lifestyle Photography",
        price: from(390),
        description: {
          en: "Photographs that give your brand an authentic visual identity.",
          de: "Fotografien, die deiner Marke eine authentische visuelle Identität geben.",
          uk: "Фотографії, що надають вашому бренду автентичну візуальну ідентичність.",
          el: "Φωτογραφίες που δίνουν στο brand σας αυθεντική οπτική ταυτότητα.",
        },
      },
      {
        id: "product-photography",
        name: "Product Photography",
        price: from(250),
        description: {
          en: "Clean, considered photography that presents your products.",
          de: "Klare, durchdachte Fotografie, die deine Produkte in Szene setzt.",
          uk: "Чиста, продумана фотографія, що представляє ваші продукти.",
          el: "Καθαρή, προσεγμένη φωτογραφία που παρουσιάζει τα προϊόντα σας.",
        },
      },
      {
        id: "photography-event-photography",
        name: "Event Photography",
        price: from(490),
        description: {
          en: "Photographic coverage of events and celebrations.",
          de: "Fotografische Begleitung von Events und Feiern.",
          uk: "Фотосупровід подій та святкувань.",
          el: "Φωτογραφική κάλυψη εκδηλώσεων και εορτασμών.",
        },
      },
    ],
  },
  {
    id: "hotels",
    anchor: "hotels-hospitality",
    number: "05",
    title: { ...same("Hotels & Hospitality"), de: "Hotels & Hospitality" },
    projectType: "hotels-hospitality",
    items: [
      {
        id: "hotels-individual",
        name: { de: "Individuelles Angebot", en: "Individual offer", uk: "Індивідуальна пропозиція", el: "Εξατομικευμένη προσφορά" },
        price: { kind: "request" },
        description: { de: "", en: "", uk: "", el: "" },
      },
    ],
  },
  {
    id: "events",
    anchor: "events-experiences",
    number: "06",
    title: same("Weddings & Events"),
    projectType: "weddings-events",
    items: [
      {
        id: "event-photography",
        name: "Event Photography",
        price: from(490),
        description: {
          en: "Photographic coverage that captures the atmosphere and key moments of your event.",
          de: "Fotografische Begleitung, die Atmosphäre und besondere Momente deines Events festhält.",
          uk: "Фотосупровід, що передає атмосферу та ключові моменти вашої події.",
          el: "Φωτογραφική κάλυψη που αποτυπώνει την ατμόσφαιρα και τις στιγμές της εκδήλωσής σας.",
        },
      },
      {
        id: "event-videography",
        name: "Event Videography",
        price: from(890),
        description: {
          en: "Video coverage that brings your event to life in motion.",
          de: "Videobegleitung, die dein Event in Bewegung zum Leben erweckt.",
          uk: "Відеосупровід, що оживляє вашу подію в русі.",
          el: "Βιντεοσκόπηση που ζωντανεύει την εκδήλωσή σας σε κίνηση.",
        },
      },
      {
        id: "event-film",
        name: "Event Film",
        price: from(1290),
        description: {
          en: "A cinematic film that tells the story of your event.",
          de: "Ein cineastischer Film, der die Geschichte deines Events erzählt.",
          uk: "Кінематографічний фільм, що розповідає історію вашої події.",
          el: "Μια κινηματογραφική ταινία που αφηγείται την ιστορία της εκδήλωσής σας.",
        },
      },
      {
        id: "event-photo-video",
        name: "Event Photo & Video",
        price: from(1490),
        description: {
          en: "Photo and video coverage combined, from a single team.",
          de: "Foto- und Videobegleitung in Kombination, aus einer Hand.",
          uk: "Фото- та відеосупровід разом, від однієї команди.",
          el: "Συνδυασμένη κάλυψη φωτογραφίας και βίντεο, από μία ομάδα.",
        },
      },
      {
        id: "premium-event-production",
        name: "Premium Event Production",
        price: from(2490),
        description: {
          en: "Our most comprehensive event production, with a cinematic approach.",
          de: "Unsere umfassendste Event-Produktion mit cineastischem Anspruch.",
          uk: "Наша найповніша продакшн-пропозиція для подій у кінематографічному стилі.",
          el: "Η πιο ολοκληρωμένη παραγωγή εκδηλώσεων, με κινηματογραφική προσέγγιση.",
        },
      },
    ],
  },
  {
    id: "commercial",
    anchor: "commercial-brand-films",
    number: "07",
    title: same("Business & Commercial"),
    projectType: "business-commercial",
    items: [
      {
        id: "brand-video",
        name: "Brand Video",
        price: from(1490),
        description: {
          en: "A video that presents your brand, its values and its character.",
          de: "Ein Video, das deine Marke, ihre Werte und ihren Charakter präsentiert.",
          uk: "Відео, що представляє ваш бренд, його цінності та характер.",
          el: "Ένα βίντεο που παρουσιάζει το brand σας, τις αξίες και τον χαρακτήρα του.",
        },
      },
      {
        id: "commercial-film",
        name: "Commercial Film",
        price: from(2490),
        description: {
          en: "A professionally produced film for advertising and communication.",
          de: "Ein professionell produzierter Film für Werbung und Kommunikation.",
          uk: "Професійно створений фільм для реклами та комунікації.",
          el: "Μια επαγγελματικά παραγμένη ταινία για διαφήμιση και επικοινωνία.",
        },
      },
      {
        id: "premium-brand-production",
        name: "Premium Brand Production",
        price: from(3990),
        description: {
          en: "Our most extensive production for brands with high creative standards.",
          de: "Unsere umfangreichste Produktion für Marken mit hohem kreativem Anspruch.",
          uk: "Наша наймасштабніша продакшн-пропозиція для брендів із високими творчими вимогами.",
          el: "Η πιο εκτεταμένη παραγωγή μας για brands με υψηλές δημιουργικές απαιτήσεις.",
        },
      },
    ],
  },
  {
    id: "tourism",
    anchor: "tourism-destination-marketing",
    number: "08",
    title: { ...same("Tourism & Destination Marketing"), de: "Tourism & Destination Marketing" },
    projectType: "tourism-destination",
    items: [
      {
        id: "tourism-individual",
        name: { de: "Individuelles Angebot", en: "Individual offer", uk: "Індивідуальна пропозиція", el: "Εξατομικευμένη προσφορά" },
        price: { kind: "request" },
        description: { de: "", en: "", uk: "", el: "" },
      },
    ],
  },
  {
    id: "additional",
    anchor: "additional-services",
    number: "09",
    title: same("Additional Services"),
    projectType: "other",
    items: [
      {
        id: "additional-reel",
        name: "Additional Reel",
        price: from(150),
        description: {
          en: "An extra short-form reel to extend your content.",
          de: "Ein zusätzliches Reel, um deine Inhalte zu erweitern.",
          uk: "Додатковий рілс для розширення вашого контенту.",
          el: "Ένα επιπλέον reel για να επεκτείνετε το περιεχόμενό σας.",
        },
      },
      {
        id: "additional-shooting-hour",
        name: "Additional Shooting Hour",
        price: from(150),
        description: {
          en: "Extra shooting time when your project needs more.",
          de: "Zusätzliche Drehzeit, wenn dein Projekt mehr braucht.",
          uk: "Додатковий час зйомки, коли проєкту його потрібно більше.",
          el: "Επιπλέον χρόνος γυρισμάτων όταν το έργο σας χρειάζεται περισσότερο.",
        },
      },
      {
        id: "additional-photo-package",
        name: "Additional Photo Package",
        price: from(90),
        description: {
          en: "An extra photo package to complement your booking.",
          de: "Ein zusätzliches Fotopaket als Ergänzung zu deiner Buchung.",
          uk: "Додатковий фотопакет як доповнення до вашого замовлення.",
          el: "Ένα επιπλέον πακέτο φωτογραφιών ως συμπλήρωμα της κράτησής σας.",
        },
      },
      {
        id: "creative-concept-script",
        name: "Creative Concept & Script",
        price: from(250),
        description: {
          en: "Concept development and scripting for your video or campaign.",
          de: "Konzeptentwicklung und Drehbuch für dein Video oder deine Kampagne.",
          uk: "Розробка концепції та сценарію для вашого відео чи кампанії.",
          el: "Ανάπτυξη concept και σεναρίου για το βίντεο ή την καμπάνια σας.",
        },
      },
      {
        id: "express-editing",
        name: "Express Editing",
        price: { kind: "surcharge", minPercent: 25, maxPercent: 40 },
        description: {
          en: "Faster turnaround for time-critical projects, charged as a surcharge.",
          de: "Schnellere Lieferung für zeitkritische Projekte, berechnet als Aufschlag.",
          uk: "Пришвидшене виконання для термінових проєктів, оплачується як надбавка.",
          el: "Ταχύτερη παράδοση για επείγοντα έργα, με χρέωση ως προσαύξηση.",
        },
      },
      {
        id: "additional-location",
        name: "Additional Location",
        price: { kind: "request" },
        description: {
          en: "An extra shooting location, priced individually.",
          de: "Ein zusätzlicher Drehort, individuell kalkuliert.",
          uk: "Додаткова локація зйомки, вартість розраховується індивідуально.",
          el: "Μια επιπλέον τοποθεσία γυρισμάτων, με εξατομικευμένη τιμολόγηση.",
        },
      },
      {
        id: "raw-footage-delivery",
        name: "Raw Footage Delivery",
        price: { kind: "request" },
        description: {
          en: "Delivery of the unedited source material.",
          de: "Lieferung des unbearbeiteten Rohmaterials.",
          uk: "Передача необробленого вихідного матеріалу.",
          el: "Παράδοση του ακατέργαστου υλικού λήψης.",
        },
      },
      {
        id: "extended-usage-rights",
        name: "Extended Usage Rights",
        price: { kind: "request" },
        description: {
          en: "Extended usage rights beyond the standard scope.",
          de: "Erweiterte Nutzungsrechte über den Standardumfang hinaus.",
          uk: "Розширені права на використання понад стандартний обсяг.",
          el: "Εκτεταμένα δικαιώματα χρήσης πέρα από το βασικό εύρος.",
        },
      },
    ],
  },
];

/** Single access point. Swap the body for a CMS call later; callers stay unchanged. */
export const getPricingCategories = (): PricingCategory[] =>
  pricingCategories.filter((c) => c.id !== "additional");

export const findPricingItem = (id: string) => {
  for (const category of getPricingCategories()) {
    const item = category.items.find((i) => i.id === id);
    if (item) return { item, category };
  }
  return undefined;
};

export type PriceLabels = {
  from: string;
  month: string;
  onRequest: string;
};

/** Display parts: a small prefix ("From"), the main figure and a suffix ("/ month"). */
export function formatPriceParts(
  price: Price,
  locale: Locale,
  labels: PriceLabels,
): { prefix: string; main: string; suffix: string } {
  switch (price.kind) {
    case "from":
      return {
        prefix: labels.from,
        main: new Intl.NumberFormat(intlLocales[locale], {
          style: "currency",
          currency: "EUR",
          maximumFractionDigits: 0,
        }).format(price.amount),
        suffix: price.per === "month" ? labels.month : "",
      };
    case "surcharge":
      return {
        prefix: "",
        main: `+${price.minPercent}–${price.maxPercent}%`,
        suffix: "",
      };
    case "request":
      return { prefix: "", main: labels.onRequest, suffix: "" };
  }
}

/** One-line plain text, e.g. "From €690", "ab 690 €", "490 € / Monat". */
export const formatPriceText = (
  price: Price,
  locale: Locale,
  labels: PriceLabels,
) => {
  const p = formatPriceParts(price, locale, labels);
  return [p.prefix, p.main, p.suffix].filter(Boolean).join(" ");
};
