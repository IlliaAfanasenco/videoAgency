/**
 * Impressum content (German, identical for every site language).
 * Text supplied by the client — keep the legal wording verbatim.
 * A paragraph may contain line breaks ("\n"), which are rendered as-is.
 * URLs and e-mail addresses are linkified by the page component.
 */
export type ImpressumSection = {
  heading?: string;
  paragraphs: string[];
};

export const impressum: { title: string; sections: ImpressumSection[] } = {
  title: "Impressum",
  sections: [
    {
      heading: "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)",
      paragraphs: [
        "FRAME NO. 9 | Creative Agency",
        "Inhaber: Elvis Latifi\nRechtsform: Einzelunternehmen",
        "Goldschmiedstr. 13\n88045 Friedrichshafen\nDeutschland",
      ],
    },
    {
      heading: "Kontakt",
      paragraphs: [
        "Telefon: +49 176 57600686\nNur WhatsApp-Nachrichten – keine Anrufe\nE-Mail: studio@frame-no9.com\nWebsite: https://www.frame-no9.com",
      ],
    },
    {
      heading: "Unternehmensgegenstand",
      paragraphs: [
        "Foto- und Filmproduktion, professionelle Drohnenaufnahmen, Luftbildproduktion, Content Creation, Social Media Management, kreative Konzepte, Markenkommunikation und digitales Marketing.",
      ],
    },
    {
      heading: "Drohnenbetrieb und professionelle Qualifikationen",
      paragraphs: [
        "• EU-Kompetenznachweis A1/A3 (Open Category)\n• EU-Fernpilotenzeugnis A2 (Open Category)\n• STS-Fernpilotenqualifikation (Specific Category)\n• Offizielle Registrierung als UAS-Betreiber beim Luftfahrt-Bundesamt (LBA)\n• Geografische Allgemeinerlaubnis des Regierungspräsidiums Stuttgart gemäß § 21h LuftVO mit einer Geltungsdauer von zwei Jahren",
        "Der Drohnenbetrieb erfolgt unter Einhaltung der geltenden europäischen und nationalen luftrechtlichen Vorschriften, insbesondere der Durchführungsverordnung (EU) 2019/947 sowie der Luftverkehrs-Ordnung (LuftVO).",
      ],
    },
    {
      heading: "Zuständige Luftfahrtbehörde für die Allgemeinerlaubnis",
      paragraphs: [
        "Regierungspräsidium Stuttgart\nLandesluftfahrtbehörde\nWebsite: https://rp.baden-wuerttemberg.de",
      ],
    },
    {
      heading: "Umsatzsteuer",
      paragraphs: ["Es gilt die Kleinunternehmerregelung gemäß § 19 UStG."],
    },
    {
      heading: "Verantwortlich für die Inhalte dieser Website",
      paragraphs: [
        "Elvis Latifi\nGoldschmiedstr. 13\n88045 Friedrichshafen\nDeutschland",
      ],
    },
    {
      heading: "Urheberrecht",
      paragraphs: [
        "Die auf dieser Website veröffentlichten Inhalte, insbesondere Fotografien, Videos, Texte, Grafiken, Logos und Designs, unterliegen dem geltenden Urheberrecht.",
        "Eine Vervielfältigung, Bearbeitung, Verbreitung oder sonstige Nutzung außerhalb der gesetzlich zulässigen Grenzen bedarf der vorherigen Zustimmung des jeweiligen Rechteinhabers.",
        "Die Urheberrechte Dritter bleiben unberührt.",
      ],
    },
    {
      heading: "Haftung für externe Links",
      paragraphs: [
        "Diese Website kann Links zu externen Websites Dritter enthalten. Auf deren Inhalte haben wir keinen Einfluss. Für die Inhalte der verlinkten Seiten ist der jeweilige Anbieter oder Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverletzungen werden entsprechende Links entfernt.",
      ],
    },
    {
      heading: "Verbraucherstreitbeilegung",
      paragraphs: [
        "Wir sind weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
      ],
    },
    {
      paragraphs: ["© 2026 FRAME NO. 9 | Creative Agency"],
    },
  ],
};
