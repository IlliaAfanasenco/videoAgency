import type { Locale } from "@/lib/i18n";
import type { PortfolioFilter } from "@/data/projects";

type Localized<T> = Record<Locale, T>;

/** Stable ids. Projects, pricing and the contact form refer to these. Order = display order (client-approved). */
export const serviceIds = [
  "social-media-strategy",
  "content-creation",
  "drone-aerial",
  "photo-video",
  "hotels-hospitality",
  "weddings-events",
  "business-commercial",
  "tourism-destination",
] as const;
export type ServiceId = (typeof serviceIds)[number];

export type Service = {
  id: ServiceId;
  /** URL slug of the legacy /[locale]/services/[slug] route (redirects to the portfolio filter). */
  slug: string;
  /** Approved client title. */
  title: Localized<string>;
  /** Short label (case-card style lists). */
  short: string;
  /** Approved client description (shown on the card). */
  description: Localized<string>;
  /** Unique cover still (also the poster of the muted preview loop). */
  image: string;
  /** Muted preview loop shown behind the card. `image` is its poster. */
  video: string;
  /** Full-length film played inside the card when Play is pressed (optimised copy, shared with the portfolio). */
  film: string;
  /** Real orientation of `film`, `video` and `image` (all three share the same aspect ratio: 16:9 or 9:16). */
  orientation: "landscape" | "portrait";
  /** Portfolio filters the "Portfolio ansehen" button opens (a project matching any of them is shown). */
  filters: PortfolioFilter[];
};

const en = (title: string) => ({ de: title, en: title, uk: title, el: title });

export const services: Service[] = [
  {
    id: "social-media-strategy",
    slug: "social-media-strategy",
    title: { ...en("Social Media & Strategy"), de: "Social Media & Strategie" },
    short: "Social Media",
    description: {
      de: "Wir entwickeln Strategien, erstellen relevanten Content und stärken die digitale Präsenz deiner Marke.",
      en: "We develop strategies, create relevant content and strengthen your brand's digital presence.",
      uk: "Ми розробляємо стратегії, створюємо релевантний контент і посилюємо цифрову присутність вашого бренду.",
      el: "Αναπτύσσουμε στρατηγικές, δημιουργούμε σχετικό περιεχόμενο και ενισχύουμε την ψηφιακή παρουσία του brand σας.",
    },
    image: "/portfolio/covers/s-social.webp",
    video: "/portfolio/loops/s-social.mp4",
    film: "/portfolio/videos/diapori-beach-bar.mp4",
    orientation: "portrait",
    filters: ["social"],
  },
  {
    id: "content-creation",
    slug: "content-creation",
    title: en("Content Creation"),
    short: "Content Creation",
    description: {
      de: "Kreative Ideen. Starke Bilder. Individueller Content, der Aufmerksamkeit schafft und verbindet.",
      en: "Creative ideas. Strong visuals. Individual content that attracts attention and connects.",
      uk: "Креативні ідеї. Сильні візуальні образи. Індивідуальний контент, який привертає увагу та об'єднує.",
      el: "Δημιουργικές ιδέες. Δυνατές εικόνες. Εξατομικευμένο περιεχόμενο που τραβά την προσοχή και συνδέει.",
    },
    image: "/portfolio/covers/s-content.webp",
    video: "/portfolio/loops/s-content.mp4",
    film: "/portfolio/videos/fournoi-beach.mp4",
    orientation: "portrait",
    filters: ["social", "photography"],
  },
  {
    id: "drone-aerial",
    slug: "drone-aerial",
    title: en("Drone & Aerial Production"),
    short: "Drone & Aerial",
    description: {
      de: "Professionelle Luftaufnahmen und außergewöhnliche Perspektiven für anspruchsvolle Projekte.",
      en: "Professional aerial footage and extraordinary perspectives for demanding projects.",
      uk: "Професійна аерозйомка та незвичайні ракурси для вимогливих проєктів.",
      el: "Επαγγελματικές εναέριες λήψεις και ασυνήθιστες οπτικές γωνίες για απαιτητικά έργα.",
    },
    image: "/portfolio/covers/s-drone.webp",
    video: "/portfolio/loops/s-drone.mp4",
    film: "/portfolio/videos/aerial-friedrichshafen.mp4",
    orientation: "landscape",
    filters: ["aerial"],
  },
  {
    id: "photo-video",
    slug: "photo-video-production",
    title: {
      ...en("Photography & Film Production"),
      de: "Fotografie & Filmproduktion",
    },
    short: "Photo & Film",
    description: {
      de: "Authentische Fotografie und cineastische Filme, die Geschichten erzählen und Emotionen transportieren.",
      en: "Authentic photography and cinematic films that tell stories and convey emotions.",
      uk: "Автентична фотографія та кінематографічні фільми, які розповідають історії та передають емоції.",
      el: "Αυθεντική φωτογραφία και κινηματογραφικές ταινίες που αφηγούνται ιστορίες και μεταφέρουν συναισθήματα.",
    },
    image: "/portfolio/covers/s-film.webp",
    video: "/portfolio/loops/s-film.mp4",
    film: "/portfolio/videos/schlosskirche.mp4",
    orientation: "landscape",
    filters: ["photography", "commercial"],
  },
  {
    id: "hotels-hospitality",
    slug: "hotels-hospitality",
    title: en("Hotels & Hospitality"),
    short: "Hotels",
    description: {
      de: "Wir machen Atmosphäre sichtbar und schaffen visuelle Erlebnisse, die Gäste inspirieren.",
      en: "We make atmosphere visible and create visual experiences that inspire guests.",
      uk: "Ми робимо атмосферу видимою й створюємо візуальні враження, що надихають гостей.",
      el: "Κάνουμε την ατμόσφαιρα ορατή και δημιουργούμε οπτικές εμπειρίες που εμπνέουν τους επισκέπτες.",
    },
    image: "/portfolio/covers/s-hotels.webp",
    video: "/portfolio/loops/s-hotels.mp4",
    film: "/portfolio/videos/hotel-austria.mp4",
    orientation: "landscape",
    filters: ["hotels"],
  },
  {
    id: "weddings-events",
    slug: "weddings-events",
    title: en("Weddings & Events"),
    short: "Weddings & Events",
    description: {
      de: "Besondere Momente. Echte Emotionen. Erinnerungen, die bleiben.",
      en: "Special moments. Real emotions. Memories that last.",
      uk: "Особливі моменти. Справжні емоції. Спогади, що залишаються.",
      el: "Ξεχωριστές στιγμές. Αληθινά συναισθήματα. Αναμνήσεις που μένουν.",
    },
    image: "/portfolio/covers/s-weddings.webp",
    video: "/portfolio/loops/s-weddings.mp4",
    film: "/portfolio/videos/windmills-mitata.mp4",
    orientation: "portrait",
    filters: ["events", "weddings"],
  },
  {
    id: "business-commercial",
    slug: "business-commercial",
    title: en("Business & Commercial"),
    short: "Business",
    description: {
      de: "Individuelle Werbefilme und visuelle Kampagnen, die Unternehmen und Marken wirkungsvoll präsentieren.",
      en: "Custom commercials and visual campaigns that present companies and brands with impact.",
      uk: "Індивідуальні рекламні фільми та візуальні кампанії, що ефектно презентують компанії та бренди.",
      el: "Εξατομικευμένες διαφημιστικές ταινίες και οπτικές καμπάνιες που παρουσιάζουν αποτελεσματικά εταιρείες και brands.",
    },
    image: "/portfolio/covers/s-business.webp",
    video: "/portfolio/loops/s-business.mp4",
    film: "/portfolio/videos/el-sol-hotel.mp4",
    orientation: "portrait",
    filters: ["commercial"],
  },
  {
    id: "tourism-destination",
    slug: "tourism-destination-marketing",
    title: en("Tourism & Destination Marketing"),
    short: "Tourism",
    description: {
      de: "Wir erzählen die Geschichten besonderer Orte und machen Destinationen emotional erlebbar.",
      en: "We tell the stories of special places and make destinations emotionally tangible.",
      uk: "Ми розповідаємо історії особливих місць і робимо напрями емоційно відчутними.",
      el: "Αφηγούμαστε τις ιστορίες ξεχωριστών τόπων και κάνουμε τους προορισμούς συναισθηματικά βιωματικούς.",
    },
    image: "/portfolio/covers/s-tourism.webp",
    video: "/portfolio/loops/s-tourism.mp4",
    film: "/portfolio/videos/kythira-summer.mp4",
    orientation: "landscape",
    filters: ["tourism"],
  },
];

export const getService = (id: ServiceId) => services.find((s) => s.id === id)!;
export const getServiceBySlug = (slug: string) =>
  services.find((s) => s.slug === slug);

/** Portfolio page preselected with a service's filters. */
export const portfolioHref = (s: Service, locale: Locale) =>
  `/${locale}/portfolio?filter=${s.filters.join(",")}`;
