import { intlLocales, type Locale, type Localized } from "@/lib/locales";
import { getService } from "@/data/services";
import type { ProjectTypeId } from "@/lib/contact-schema";

/**
 * SERVICES & PRICING: the single source of truth for the /pricing page and for the
 * "Request a Project" prefill of the contact form.
 * Server-side data: the browser only gets the finished strings (lib/pricing-view.ts).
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
  /** Package tier or localized service name. */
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

const label = (
  en: string,
  de: string,
  uk: string,
  el: string,
): Localized<string> => ({ de, en, uk, el });

const from = (amount: number, per?: "month"): Price => ({
  kind: "from",
  amount,
  ...(per ? { per } : {}),
});

const pricingCategories: PricingCategory[] = [
  {
    id: "social-management",
    anchor: "social-media-management",
    number: "01",
    title: getService("social-media-strategy").title,
    projectType: "social-media-strategy",
    note: {
      en: "Social Media Management does not automatically include photo and video production.",
      de: "Social Media Management beinhaltet nicht automatisch Foto- und Videoproduktion.",
      uk: "Ведення соцмереж автоматично не включає фото- та відеозйомку.",
      el: "Η διαχείριση κοινωνικών δικτύων δεν περιλαμβάνει αυτόματα φωτογράφιση και παραγωγή βίντεο.",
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
          el: "Μια σταθερή βάση για τακτική παρουσία στα κοινωνικά σας δίκτυα.",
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
          el: "Για επωνυμίες που θέλουν να αναπτύξουν πιο ενεργά τα κανάλια τους.",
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
    title: getService("content-creation").title,
    projectType: "content-creation",
    items: [
      {
        id: "social-media-content-session",
        name: label(
          "Social Media Content Session",
          "Dreh für Social Media",
          "Зйомка для соцмереж",
          "Γύρισμα για κοινωνικά δίκτυα",
        ),
        price: from(690),
        description: {
          en: "A focused shoot for fresh social media content, tailored to your brand.",
          de: "Ein fokussierter Dreh für frische Social-Media-Inhalte, abgestimmt auf deine Marke.",
          uk: "Цілеспрямована зйомка свіжого контенту для соцмереж, створена під ваш бренд.",
          el: "Στοχευμένο γύρισμα για φρέσκο περιεχόμενο για κοινωνικά δίκτυα, προσαρμοσμένο στην επωνυμία σας.",
        },
      },
      {
        id: "content-day",
        name: label(
          "Content Day",
          "Drehtag für Social Media",
          "Знімальний день для соцмереж",
          "Ημέρα γυρισμάτων για κοινωνικά δίκτυα",
        ),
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
        name: label(
          "Monthly Content Production",
          "Monatliche Content-Produktion",
          "Щомісячне виробництво контенту",
          "Μηνιαία παραγωγή περιεχομένου",
        ),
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
        name: label(
          "Full Content Campaign",
          "Komplette Content-Kampagne",
          "Повна контент-кампанія",
          "Ολοκληρωμένη καμπάνια περιεχομένου",
        ),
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
    title: getService("drone-aerial").title,
    projectType: "drone-aerial",
    items: [
      {
        id: "drone-footage",
        name: label(
          "Drone Footage",
          "Drohnenaufnahmen",
          "Зйомка дроном",
          "Λήψεις με drone",
        ),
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
        name: label(
          "FPV Production",
          "FPV-Aufnahmen",
          "Зйомка FPV",
          "Λήψεις FPV",
        ),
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
        name: label(
          "Cinematic Aerial Production",
          "Filmische Luftaufnahmen",
          "Кінематографічна аерозйомка",
          "Κινηματογραφικές εναέριες λήψεις",
        ),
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
    title: label("Photography", "Fotografie", "Фотографія", "Φωτογραφία"),
    projectType: "photo-video",
    items: [
      {
        id: "portrait-photography",
        name: label(
          "Portrait Photography",
          "Porträtfotografie",
          "Портретна фотографія",
          "Φωτογράφιση πορτρέτου",
        ),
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
        name: label(
          "Business & Corporate Photography",
          "Unternehmensfotografie",
          "Корпоративна фотографія",
          "Εταιρική φωτογράφιση",
        ),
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
        name: label(
          "Brand & Lifestyle Photography",
          "Marken- und Lifestyle-Fotografie",
          "Фотографія для брендів і лайфстайл-зйомка",
          "Φωτογράφιση επωνυμίας και τρόπου ζωής",
        ),
        price: from(390),
        description: {
          en: "Photographs that give your brand an authentic visual identity.",
          de: "Fotografien, die deiner Marke eine authentische visuelle Identität geben.",
          uk: "Фотографії, що надають вашому бренду автентичну візуальну ідентичність.",
          el: "Φωτογραφίες που δίνουν στην επωνυμία σας αυθεντική οπτική ταυτότητα.",
        },
      },
      {
        id: "product-photography",
        name: label(
          "Product Photography",
          "Produktfotografie",
          "Предметна фотографія",
          "Φωτογράφιση προϊόντων",
        ),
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
        name: label(
          "Event Photography",
          "Veranstaltungsfotografie",
          "Фотозйомка подій",
          "Φωτογράφιση εκδηλώσεων",
        ),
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
    title: getService("hotels-hospitality").title,
    projectType: "hotels-hospitality",
    items: [
      {
        id: "hotels-individual",
        name: {
          de: "Individuelles Angebot",
          en: "Individual offer",
          uk: "Індивідуальна пропозиція",
          el: "Εξατομικευμένη προσφορά",
        },
        price: { kind: "request" },
        description: { de: "", en: "", uk: "", el: "" },
      },
    ],
  },
  {
    id: "events",
    anchor: "events-experiences",
    number: "06",
    title: getService("weddings-events").title,
    projectType: "weddings-events",
    items: [
      {
        id: "event-photography",
        name: label(
          "Event Photography",
          "Veranstaltungsfotografie",
          "Фотозйомка подій",
          "Φωτογράφιση εκδηλώσεων",
        ),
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
        name: label(
          "Event Videography",
          "Videoaufnahmen für Veranstaltungen",
          "Відеозйомка подій",
          "Βιντεοσκόπηση εκδηλώσεων",
        ),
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
        name: label(
          "Event Film",
          "Veranstaltungsfilm",
          "Фільм про подію",
          "Ταινία εκδήλωσης",
        ),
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
        name: label(
          "Event Photo & Video",
          "Foto und Video für Veranstaltungen",
          "Фото- та відеозйомка подій",
          "Φωτογράφιση και βίντεο εκδηλώσεων",
        ),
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
        name: label(
          "Premium Event Production",
          "Premium-Veranstaltungsproduktion",
          "Преміумзйомка подій",
          "Παραγωγή εκδηλώσεων Premium",
        ),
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
    title: getService("business-commercial").title,
    projectType: "business-commercial",
    items: [
      {
        id: "brand-video",
        name: label(
          "Brand Video",
          "Markenvideo",
          "Відео для бренду",
          "Βίντεο για την επωνυμία",
        ),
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
        name: label(
          "Commercial Film",
          "Werbefilm",
          "Рекламний фільм",
          "Διαφημιστική ταινία",
        ),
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
        name: label(
          "Premium Brand Production",
          "Premium-Produktion für Marken",
          "Преміумпродакшн для брендів",
          "Παραγωγή Premium για επωνυμίες",
        ),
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
    title: getService("tourism-destination").title,
    projectType: "tourism-destination",
    items: [
      {
        id: "tourism-individual",
        name: {
          de: "Individuelles Angebot",
          en: "Individual offer",
          uk: "Індивідуальна пропозиція",
          el: "Εξατομικευμένη προσφορά",
        },
        price: { kind: "request" },
        description: { de: "", en: "", uk: "", el: "" },
      },
    ],
  },
  {
    id: "additional",
    anchor: "additional-services",
    number: "09",
    title: label(
      "Additional Services",
      "Zusatzleistungen",
      "Додаткові послуги",
      "Πρόσθετες υπηρεσίες",
    ),
    projectType: "other",
    items: [
      {
        id: "additional-reel",
        name: label(
          "Additional Reel",
          "Zusätzliches Reel",
          "Додаткове коротке відео",
          "Πρόσθετο σύντομο βίντεο",
        ),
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
        name: label(
          "Additional Shooting Hour",
          "Zusätzliche Drehstunde",
          "Додаткова година зйомки",
          "Πρόσθετη ώρα γυρισμάτων",
        ),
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
        name: label(
          "Additional Photo Package",
          "Zusätzliches Fotopaket",
          "Додатковий фотопакет",
          "Πρόσθετο πακέτο φωτογραφιών",
        ),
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
        name: label(
          "Creative Concept & Script",
          "Kreativkonzept & Drehbuch",
          "Креативна концепція та сценарій",
          "Δημιουργική ιδέα και σενάριο",
        ),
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
        name: label(
          "Express Editing",
          "Express-Schnitt",
          "Терміновий монтаж",
          "Ταχεία επεξεργασία βίντεο",
        ),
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
        name: label(
          "Additional Location",
          "Zusätzlicher Drehort",
          "Додаткова локація для зйомки",
          "Πρόσθετη τοποθεσία γυρισμάτων",
        ),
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
        name: label(
          "Raw Footage Delivery",
          "Übergabe des Rohmaterials",
          "Передача вихідних матеріалів",
          "Παράδοση αμοντάριστου υλικού",
        ),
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
        name: label(
          "Extended Usage Rights",
          "Erweiterte Nutzungsrechte",
          "Розширені права використання",
          "Εκτεταμένα δικαιώματα χρήσης",
        ),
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

export type PriceLabels = {
  from: string;
  month: string;
  onRequest: string;
};

/** One-line price, e.g. "From €690", "Ab 490 € / Monat", "+25–40%". */
export function formatPriceText(
  price: Price,
  locale: Locale,
  labels: PriceLabels,
): string {
  switch (price.kind) {
    case "from": {
      const amount = new Intl.NumberFormat(intlLocales[locale], {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(price.amount);
      return [labels.from, amount, price.per === "month" && labels.month]
        .filter(Boolean)
        .join(" ");
    }
    case "surcharge":
      return `+${price.minPercent}–${price.maxPercent}%`;
    case "request":
      return labels.onRequest;
  }
}
