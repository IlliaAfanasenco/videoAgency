import type { Locale, Localized } from "@/lib/locales";
import type { PortfolioFilter } from "@/data/portfolio-filters";
import { getService, type ServiceId } from "@/data/services";

export type Photo = { src: string; thumb: string; width: number; height: number };

type Project = {
  id: string;
  /** Portfolio categories (a project may belong to several). */
  categories: PortfolioFilter[];
  /** Services provided (shown as the "Leistungen" list). */
  services: ServiceId[];
  title: Localized<string>;
  location?: Localized<string>;
  description: Localized<string>;
  orientation: "landscape" | "portrait";
  /** Unique cover (video poster, or first photo). */
  cover: string;
  featured: boolean;
  /** Lower numbers come first. */
  order: number;
} & (
  | {
      kind: "video";
      /** Optimised H.264 MP4. Only requested after Play is pressed. */
      video: string;
    }
  | { kind: "photo"; photos: Photo[] }
);

/** What a project card shows, in one language: the only project data that is sent to the browser. */
export type ProjectView = {
  id: string;
  categories: PortfolioFilter[];
  title: string;
  location?: string;
  description: string;
  /** Service titles, ready to print. */
  services: string;
  media:
    | {
        kind: "video";
        src: string;
        poster: string;
        orientation: "landscape" | "portrait";
      }
    | { kind: "photo"; photos: Photo[] };
};

const t = (de: string, en: string, uk: string, el: string): Localized<string> => ({
  de,
  en,
  uk,
  el,
});
const same = (s: string) => t(s, s, s, s);

const GR = t(
  "Griechenland",
  "Greece",
  "Греція",
  "Ελλάδα",
);
const KYTHIRA = t(
  "Kythira, Griechenland",
  "Kythira, Greece",
  "Кітіра, Греція",
  "Κύθηρα, Ελλάδα",
);
const FN = t(
  "Friedrichshafen, Deutschland",
  "Friedrichshafen, Germany",
  "Фрідріхсхафен, Німеччина",
  "Φρίντριχσχαφεν, Γερμανία",
);
const KYTHIRA_TEXT = t(
  "Visuelles Destination Marketing, das Natur, Kultur und die einzigartige Atmosphäre der griechischen Insel einfängt.",
  "Visual destination marketing that captures the nature, culture and unique atmosphere of the Greek island.",
  "Візуальний маркетинг напряму, що передає природу, культуру та неповторну атмосферу грецького острова.",
  "Οπτικό destination marketing που αποτυπώνει τη φύση, τον πολιτισμό και τη μοναδική ατμόσφαιρα του ελληνικού νησιού.",
);

const photo = (name: string, width: number, height: number): Photo => ({
  src: `/portfolio/photos/${name}.jpg`,
  thumb: `/portfolio/photos/${name}-t.jpg`,
  width,
  height,
});
const portrait = (name: string) => photo(name, 934, 1400);

/**
 * PUBLISHED PROJECTS: real client material only. Titles/locations are the client's; descriptions of the
 * hotel and photo projects and all "services" lists are derived from what the footage shows and need
 * client confirmation (see the hand-over report). Optimised files live in public/portfolio/.
 */
const published: Project[] = [
  {
    id: "oktoberfest-friedrichshafen",
    categories: ["events"],
    services: ["weddings-events", "photo-video"],
    title: same("Oktoberfest Friedrichshafen"),
    location: FN,
    description: t(
      "Dynamische Eventproduktion voller Emotionen, Energie und authentischer Momente.",
      "Dynamic event production full of emotion, energy and authentic moments.",
      "Динамічне подієве відео, сповнене емоцій, енергії та справжніх моментів.",
      "Δυναμική παραγωγή εκδήλωσης γεμάτη συναίσθημα, ενέργεια και αυθεντικές στιγμές.",
    ),
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-oktoberfest.webp",
    video: "/portfolio/videos/oktoberfest-friedrichshafen.mp4",
    featured: true,
    order: 1,
  },
  {
    id: "windmills-mitata",
    categories: ["events", "weddings", "aerial"],
    services: ["weddings-events", "drone-aerial", "photo-video"],
    title: same("Windmills"),
    location: t(
      "Mitata, Kythira, Griechenland",
      "Mitata, Kythira, Greece",
      "Мітата, Кітіра, Греція",
      "Μητάτα, Κύθηρα, Ελλάδα",
    ),
    description: t(
      "Atmosphärische Eventaufnahmen aus außergewöhnlichen Perspektiven.",
      "Atmospheric event footage from extraordinary perspectives.",
      "Атмосферні кадри події з незвичайних ракурсів.",
      "Ατμοσφαιρικά πλάνα εκδήλωσης από ασυνήθιστες οπτικές γωνίες.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-windmills.webp",
    video: "/portfolio/videos/windmills-mitata.mp4",
    featured: true,
    order: 2,
  },
  {
    id: "kythira-island-1",
    categories: ["tourism", "aerial"],
    services: ["tourism-destination", "drone-aerial", "photo-video"],
    title: same("Kythira Island · I"),
    location: KYTHIRA,
    description: KYTHIRA_TEXT,
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-kythira-summer.webp",
    video: "/portfolio/videos/kythira-summer.mp4",
    featured: true,
    order: 3,
  },
  {
    id: "el-sol-hotel",
    categories: ["commercial", "hotels", "social", "aerial"],
    services: ["business-commercial", "hotels-hospitality", "photo-video"],
    title: same("El Sol Hotel"),
    location: KYTHIRA,
    description: t(
      "Eine visuelle Reise durch Atmosphäre, Gastfreundschaft und besondere Urlaubsmomente.",
      "A visual journey through atmosphere, hospitality and special holiday moments.",
      "Візуальна подорож крізь атмосферу, гостинність і особливі моменти відпустки.",
      "Ένα οπτικό ταξίδι μέσα από ατμόσφαιρα, φιλοξενία και ξεχωριστές στιγμές διακοπών.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-el-sol.webp",
    video: "/portfolio/videos/el-sol-hotel.mp4",
    featured: true,
    order: 4,
  },
  {
    id: "hotel-austria",
    categories: ["hotels", "aerial"],
    services: ["hotels-hospitality", "drone-aerial", "photo-video"],
    title: t("Hotel in Österreich", "Hotel in Austria", "Готель в Австрії", "Ξενοδοχείο στην Αυστρία"),
    location: t("Österreich", "Austria", "Австрія", "Αυστρία"),
    description: t(
      "Hotelfilm mit Pool, Architektur und alpiner Umgebung aus Boden- und Luftperspektive.",
      "Hotel film with pool, architecture and alpine surroundings from ground and aerial perspectives.",
      "Фільм про готель: басейн, архітектура та альпійське оточення з землі й з повітря.",
      "Ταινία ξενοδοχείου με πισίνα, αρχιτεκτονική και αλπικό περιβάλλον από το έδαφος και τον αέρα.",
    ),
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-hotel-at.webp",
    video: "/portfolio/videos/hotel-austria.mp4",
    featured: true,
    order: 5,
  },
  {
    id: "fournoi-beach",
    categories: ["commercial", "tourism", "social", "aerial"],
    services: ["business-commercial", "tourism-destination", "drone-aerial"],
    title: same("Fournoi Beach"),
    location: KYTHIRA,
    description: t(
      "Cineastische Aufnahmen, die das mediterrane Lebensgefühl vermitteln.",
      "Cinematic footage that conveys the Mediterranean way of life.",
      "Кінематографічні кадри, що передають середземноморський стиль життя.",
      "Κινηματογραφικά πλάνα που μεταφέρουν τον μεσογειακό τρόπο ζωής.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-fournoi.webp",
    video: "/portfolio/videos/fournoi-beach.mp4",
    featured: false,
    order: 6,
  },
  {
    id: "stadtwerke-oktoberfest",
    categories: ["commercial", "events"],
    services: ["business-commercial", "photo-video"],
    title: same("Stadtwerke | Oktoberfest Friedrichshafen"),
    location: FN,
    description: t(
      "Eine kreative Filmproduktion rund um Mobilität und das Oktoberfest Friedrichshafen.",
      "A creative film production about mobility and the Oktoberfest Friedrichshafen.",
      "Креативна відеопродукція про мобільність і Oktoberfest у Фрідріхсхафені.",
      "Μια δημιουργική παραγωγή ταινίας γύρω από την κινητικότητα και το Oktoberfest Φρίντριχσχαφεν.",
    ),
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-stadtwerke.webp",
    video: "/portfolio/videos/stadtwerke-oktoberfest.mp4",
    featured: false,
    order: 7,
  },
  {
    id: "karavas-bakery",
    categories: ["events", "social"],
    services: ["weddings-events", "photo-video", "drone-aerial"],
    title: same("Karavas Bakery | 20 Years Anniversary"),
    location: KYTHIRA,
    description: t(
      "Ein emotionaler Jubiläumsfilm zum zwanzigjährigen Bestehen der Bäckerei.",
      "An emotional anniversary film for the bakery's twentieth birthday.",
      "Емоційний ювілейний фільм до двадцятиріччя пекарні.",
      "Μια συγκινητική ταινία επετείου για τα είκοσι χρόνια του φούρνου.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-karavas.webp",
    video: "/portfolio/videos/karavas-bakery.mp4",
    featured: false,
    order: 8,
  },
  {
    id: "friedrichshafen",
    categories: ["tourism", "aerial"],
    services: ["tourism-destination", "photo-video", "drone-aerial"],
    title: t(
      "Stadt Friedrichshafen",
      "City of Friedrichshafen",
      "Місто Фрідріхсхафен",
      "Πόλη Φρίντριχσχαφεν",
    ),
    location: t(
      "Deutschland",
      "Germany",
      "Німеччина",
      "Γερμανία",
    ),
    description: t(
      "Ein cineastisches Stadtporträt, das die Vielfalt und den Charakter Friedrichshafens sichtbar macht.",
      "A cinematic city portrait that reveals the diversity and character of Friedrichshafen.",
      "Кінематографічний портрет міста, що розкриває різноманітність і характер Фрідріхсхафена.",
      "Ένα κινηματογραφικό πορτρέτο της πόλης που αναδεικνύει την ποικιλία και τον χαρακτήρα του Φρίντριχσχαφεν.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-friedrichshafen.webp",
    video: "/portfolio/videos/friedrichshafen-city.mp4",
    featured: false,
    order: 9,
  },
  {
    id: "hotel-greece-1",
    categories: ["hotels", "aerial"],
    services: ["hotels-hospitality", "drone-aerial", "photo-video"],
    title: t("Hotel in Griechenland I", "Hotel in Greece I", "Готель у Греції I", "Ξενοδοχείο στην Ελλάδα I"),
    location: GR,
    description: t(
      "Hotelfilm mit Luftaufnahmen der Anlage, ihrer Gärten und besonderer Abendstimmung.",
      "Hotel film with aerial footage of the property, its gardens and a special evening atmosphere.",
      "Фільм про готель з аерозйомкою території, садів і особливою вечірньою атмосферою.",
      "Ταινία ξενοδοχείου με εναέρια πλάνα του συγκροτήματος, των κήπων και της βραδινής ατμόσφαιρας.",
    ),
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-hotel-gr-1.webp",
    video: "/portfolio/videos/hotel-greece-1.mp4",
    featured: false,
    order: 10,
  },
  {
    id: "diapori-beach-bar",
    categories: ["commercial", "social", "aerial"],
    services: ["business-commercial", "photo-video", "drone-aerial"],
    title: same("Diapori Beach Bar"),
    location: KYTHIRA,
    description: t(
      "Ein atmosphärischer Werbefilm, der Genuss, Ambiente und mediterranes Lebensgefühl verbindet.",
      "An atmospheric commercial that combines enjoyment, ambience and the Mediterranean way of life.",
      "Атмосферний рекламний фільм, що поєднує насолоду, затишок і середземноморський стиль життя.",
      "Μια ατμοσφαιρική διαφημιστική ταινία που συνδυάζει απόλαυση, όμορφο περιβάλλον και μεσογειακό τρόπο ζωής.",
    ),
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-diapori.webp",
    video: "/portfolio/videos/diapori-beach-bar.mp4",
    featured: false,
    order: 11,
  },
  {
    id: "kythira-island-2",
    categories: ["tourism", "social"],
    services: ["tourism-destination", "photo-video", "drone-aerial"],
    title: same("Kythira Island · II"),
    location: KYTHIRA,
    description: KYTHIRA_TEXT,
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-kythira-welcome.webp",
    video: "/portfolio/videos/kythira-welcome.mp4",
    featured: false,
    order: 12,
  },
  {
    id: "premium-store-event",
    categories: ["photography", "events"],
    services: ["photo-video", "weddings-events"],
    title: t(
      "Event im Premium-Store",
      "Event in a premium store",
      "Подія в преміум-магазині",
      "Εκδήλωση σε premium κατάστημα",
    ),
    description: t(
      "Fotografische Begleitung eines Events in einem Premium-Store: Atmosphäre, Details und Gäste.",
      "Photographic coverage of an event in a premium store: atmosphere, details and guests.",
      "Фотосупровід події в преміум-магазині: атмосфера, деталі та гості.",
      "Φωτογραφική κάλυψη εκδήλωσης σε premium κατάστημα: ατμόσφαιρα, λεπτομέρειες και καλεσμένοι.",
    ),
    kind: "photo",
    orientation: "portrait",
    cover: "/portfolio/photos/store-01.jpg",
    photos: [
      portrait("store-01"),
      portrait("store-02"),
      portrait("store-03"),
      portrait("store-04"),
      portrait("store-05"),
      portrait("store-06"),
      portrait("store-07"),
      photo("store-08", 1400, 934),
      portrait("store-09"),
    ],
    featured: false,
    order: 13,
  },
  {
    id: "kythira-island-3",
    categories: ["tourism", "social"],
    services: ["tourism-destination", "photo-video", "drone-aerial"],
    title: same("Kythira Island · III"),
    location: KYTHIRA,
    description: KYTHIRA_TEXT,
    kind: "video",
    orientation: "portrait",
    cover: "/portfolio/covers/p-kythira-sea.webp",
    video: "/portfolio/videos/kythira-sea-jet.mp4",
    featured: false,
    order: 14,
  },
  {
    id: "hotel-greece-2",
    categories: ["hotels", "aerial"],
    services: ["hotels-hospitality", "drone-aerial"],
    title: t("Hotel in Griechenland II", "Hotel in Greece II", "Готель у Греції II", "Ξενοδοχείο στην Ελλάδα II"),
    location: GR,
    description: t(
      "Luftaufnahme eines Hotels mit Pool und Blick auf Küste und Meer.",
      "Aerial shot of a hotel with pool and a view of the coast and sea.",
      "Аерозйомка готелю з басейном і видом на узбережжя та море.",
      "Εναέρια λήψη ξενοδοχείου με πισίνα και θέα στην ακτή και τη θάλασσα.",
    ),
    kind: "video",
    orientation: "landscape",
    cover: "/portfolio/covers/p-hotel-gr-2.webp",
    video: "/portfolio/videos/hotel-greece-2.mp4",
    featured: false,
    order: 15,
  },
  {
    id: "balloon-decor",
    categories: ["photography", "events"],
    services: ["photo-video"],
    title: t(
      "Ballondekoration",
      "Balloon decoration",
      "Декор з повітряних кульок",
      "Διακόσμηση με μπαλόνια",
    ),
    description: t(
      "Fotografisches Projekt für eine Spezialistin für Eventdekoration mit Luftballons.",
      "Photo project for an event decoration specialist working with balloons.",
      "Фотопроєкт для спеціалістки з оформлення подій повітряними кульками.",
      "Φωτογραφικό project για ειδικό στη διακόσμηση εκδηλώσεων με μπαλόνια.",
    ),
    kind: "photo",
    orientation: "portrait",
    cover: "/portfolio/photos/balloons-03.jpg",
    photos: [
      portrait("balloons-03"),
      portrait("balloons-02"),
      portrait("balloons-01"),
      portrait("balloons-04"),
    ],
    featured: false,
    order: 16,
  },
];

const all = [...published].sort((a, b) => a.order - b.order);

const view = (p: Project, locale: Locale): ProjectView => ({
  id: p.id,
  categories: p.categories,
  title: p.title[locale],
  location: p.location?.[locale],
  description: p.description[locale],
  services: p.services.map((id) => getService(id).title[locale]).join(" · "),
  media:
    p.kind === "video"
      ? {
          kind: "video",
          src: p.video,
          poster: p.cover,
          orientation: p.orientation,
        }
      : { kind: "photo", photos: p.photos },
});

export const getProjects = (locale: Locale) => all.map((p) => view(p, locale));
export const getFeaturedProjects = (locale: Locale) =>
  all.filter((p) => p.featured).map((p) => view(p, locale));
