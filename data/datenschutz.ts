import type { Locale } from "@/lib/locales";

/**
 * Privacy policy. Working version written by the developer from what the code does; open questions and the
 * checks behind each statement are in docs/DATENSCHUTZ.md. Keep the four languages in step.
 */
export type PolicySection = { heading: string; paragraphs: string[] };

/**
 * Approval of the text by the site owner or their lawyer. null = not approved: the page then carries
 * data-legal-draft (not visible) and `npm run preflight` refuses production.
 * Set it only after a real approval of exactly this text, and back to null when the text changes.
 */
export const policyApproval: { by: string; date: string } | null = null;

export const datenschutz: Record<Locale, PolicySection[]> = {
  de: [
    {
      heading: "1. Verantwortlicher",
      paragraphs: [
        "FRAME NO. 9 | Creative Agency\nInhaber: Elvis Latifi (Einzelunternehmen)\nGoldschmiedstr. 13\n88045 Friedrichshafen\nDeutschland",
        "E-Mail: studio@frame-no9.com",
      ],
    },
    {
      heading: "2. Hosting und Serverprotokolle (Vercel)",
      paragraphs: [
        "Diese Website wird bei Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA, gehostet. Beim Aufruf einer Seite überträgt Ihr Browser technisch notwendige Daten an die Server von Vercel, insbesondere Ihre IP-Adresse. Ohne diese Daten kann die Website nicht ausgeliefert werden.",
        "In den Serverprotokollen können insbesondere enthalten sein:\n• Zeitpunkt und aufgerufene Adresse einschließlich ihrer Parameter\n• Statuscode und technische Kennung der Anfrage\n• Browserkennung (User-Agent)\n• Serverregion und technische Fehlermeldungen",
        "Die Protokollmeldungen, die unser Kontaktformular bei Versandfehlern selbst erzeugt, enthalten keine Angaben aus dem Formular.",
        "Zweck ist die Auslieferung, Stabilität und Sicherheit der Website.",
        "Weitere Informationen: https://vercel.com/legal/privacy-notice",
      ],
    },
    {
      heading: "3. Kontaktformular und E-Mail-Versand (Resend)",
      paragraphs: [
        "Über das Kontaktformular verarbeiten wir:\n• Pflichtangaben: Name, E-Mail-Adresse, Projektart, Projektbeschreibung\n• freiwillige Angaben: Unternehmen, Telefonnummer\n• die Bestätigung, dass Sie die Datenschutzerklärung zur Kenntnis genommen haben",
        "Ihr Browser übermittelt außerdem die Sprache der Seite, eine zufällige Kennung des Sendevorgangs und den Inhalt eines unsichtbaren Feldes, mit dem wir automatisierte Einsendungen erkennen. Diese Angaben sind nicht Teil der E-Mail an uns.",
        "Zweck ist die Bearbeitung Ihrer Anfrage. Die Website speichert Ihre Anfrage nicht in einer eigenen Datenbank. Sie wird als E-Mail über den Dienst Resend an unser Postfach gesendet. Anbieter ist Plus Five Five, Inc., 2261 Market Street #5039, San Francisco, CA 94114, USA. Resend erhält dabei die Angaben aus Ihrer Anfrage.",
        "Damit eine Anfrage bei einem erneuten Versuch nicht doppelt versendet wird, bilden wir aus der Kennung und dem Inhalt einen Prüfwert (Hash). Er wird an Resend übermittelt und vorübergehend im Arbeitsspeicher des Servers gehalten.",
        "Weitere Informationen: https://resend.com/legal/privacy-policy",
      ],
    },
    {
      heading: "4. Schutz des Formulars vor Missbrauch",
      paragraphs: [
        "Um massenhafte Einsendungen zu verhindern, begrenzen wir die Zahl der Anfragen je Besucher. Dazu verwendet der Server beim Absenden des Formulars Ihre IP-Adresse, bei IPv6 nur deren ersten Teil (/64), zusammen mit einem Zähler. Gezählt wird in Zeitfenstern von zehn Minuten.",
        "Diese Daten liegen nur im Arbeitsspeicher. Ein abgelaufener Eintrag wird beim nächsten Zugriff ersetzt, bei Platzbedarf entfernt oder spätestens mit dem Ende des Serverprozesses gelöscht. Die Website schreibt sie nicht in eine Datenbank.",
      ],
    },
    {
      heading: "5. Kontakt per E-Mail und WhatsApp",
      paragraphs: [
        "Wenn Sie uns per E-Mail schreiben, verarbeiten wir Ihre Adresse, den Inhalt der Nachricht und die technischen Begleitdaten, um Ihr Anliegen zu bearbeiten.",
        "Der WhatsApp-Kontakt ist ein einfacher Link. Erst wenn Sie ihn anklicken, wird eine Verbindung zu WhatsApp hergestellt. Schreiben Sie uns dort, verarbeiten wir Ihre Telefonnummer, Ihren Profilnamen und den Inhalt des Chats. Anbieter in der Europäischen Region ist WhatsApp Ireland Limited, das Daten auch in eigener Verantwortung verarbeitet. Sie können uns stattdessen per E-Mail oder über das Formular erreichen.",
        "Weitere Informationen: https://www.whatsapp.com/legal/privacy-policy-eea",
      ],
    },
    {
      heading: "6. Instagram und andere externe Links",
      paragraphs: [
        "Wir verlinken auf unser Instagram-Profil. Es sind keine Instagram-Inhalte, Plugins oder Zählpixel eingebunden. Beim Besuch unserer Website werden deshalb keine Daten an Instagram übertragen. Erst nach dem Anklicken gelten die Regeln des Anbieters Meta Platforms Ireland Limited.",
        "Weitere Informationen: https://privacycenter.instagram.com/policy",
        "Auch bei anderen externen Links werden Daten erst nach dem Anklicken an den jeweiligen Anbieter übertragen.",
      ],
    },
    {
      heading: "7. Cookies und Speicher im Browser",
      paragraphs: [
        "Unsere Website setzt keine eigenen Cookies und verwendet keinen localStorage. Es gibt keine Analyse-, Werbe- oder Trackingdienste.",
        "Im sessionStorage Ihres Browsers speichern wir nur:\n• f9-pre: merkt sich, dass die Startanimation bereits gezeigt wurde\n• locale-scroll: beim Sprachwechsel die Zieladresse, den sichtbaren Abschnitt und die Position auf der Seite, damit Sie an derselben Stelle weiterlesen können",
        "Der zweite Eintrag wird beim Laden der neuen Sprachversion wieder entfernt. Der übrige sessionStorage wird in der Regel mit dem Schließen des Tabs gelöscht. Wir übertragen diese Einträge nicht an unseren Server.",
      ],
    },
    {
      heading: "8. Schriften, Videos und Bilder",
      paragraphs: [
        "Schriften, Videos, Bilder und Skripte werden über unsere eigene Domain bei Vercel ausgeliefert. Es sind keine Schriften von Google, keine Videoplattformen, Karten oder anderen Inhalte Dritter eingebunden. Beim Laden dieser Dateien fallen die in Abschnitt 2 genannten Daten an.",
      ],
    },
    {
      heading: "9. Rechtsgrundlagen",
      paragraphs: [
        "• Auslieferung und Sicherheit der Website, Serverprotokolle: Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist der stabile und sichere Betrieb.\n• Anfragen über Formular, E-Mail oder WhatsApp zu einem möglichen Auftrag: Art. 6 Abs. 1 lit. b DSGVO, soweit die Anfrage von der betroffenen Person als möglicher Vertragspartei ausgeht\n• sonstige Anfragen: Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist die Beantwortung.\n• Schutz des Formulars vor Missbrauch: Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist die Abwehr automatisierter Einsendungen.\n• gesetzliche Aufbewahrungspflichten: Art. 6 Abs. 1 lit. c DSGVO\n• sessionStorage: § 25 Abs. 2 Nr. 2 TDDDG",
        "Das Kästchen im Formular bestätigt nur die Kenntnisnahme. Es ist keine Einwilligung.",
      ],
    },
    {
      heading: "10. Empfänger und Übermittlung in Drittländer",
      paragraphs: [
        "Empfänger sind die genannten Dienstleister Vercel und Resend sowie der Anbieter unseres E-Mail-Postfachs. Vercel und Resend haben ihren Sitz in den USA. Eine Verarbeitung Ihrer Daten in den USA ist daher möglich. Resend speichert nach eigenen Angaben Kontodaten einschließlich E-Mail-Metadaten und Protokollen in den USA.",
        "Für die USA besteht ein Angemessenheitsbeschluss der Europäischen Kommission für Unternehmen, die am EU-US Data Privacy Framework teilnehmen (Durchführungsbeschluss (EU) 2023/1795, Art. 45 DSGVO). Vercel Inc. und Resend sind in der offiziellen Teilnehmerliste als aktiv geführt: https://www.dataprivacyframework.gov/list",
      ],
    },
    {
      heading: "11. Speicherdauer",
      paragraphs: [
        "Wir speichern personenbezogene Daten nur so lange, wie es für den jeweiligen Zweck erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.",
        "Anfragen speichern wir, bis sie abschließend bearbeitet sind und keine Rückfragen mehr zu erwarten sind. Entsteht daraus ein Auftrag, speichern wir die zugehörigen Daten, solange sie für dessen Durchführung, zur Erfüllung gesetzlicher Aufbewahrungspflichten oder zur Klärung von Ansprüchen erforderlich sind. Danach löschen wir sie.",
        "Wie lange Serverprotokolle bei Vercel und Versanddaten bei Resend gespeichert werden, richtet sich nach den Vorgaben dieser Anbieter und den Einstellungen unserer Konten. Zu den Daten für den Schutz des Formulars siehe Abschnitt 4.",
      ],
    },
    {
      heading: "12. Ihre Rechte",
      paragraphs: [
        "Unter den gesetzlichen Voraussetzungen haben Sie das Recht auf:\n• Auskunft (Art. 15 DSGVO)\n• Berichtigung (Art. 16 DSGVO)\n• Löschung (Art. 17 DSGVO)\n• Einschränkung der Verarbeitung (Art. 18 DSGVO)\n• Datenübertragbarkeit (Art. 20 DSGVO)\n• Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)",
        "Widerspruchsrecht (Art. 21 DSGVO): Sie können aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit der Verarbeitung Ihrer Daten widersprechen, die auf Art. 6 Abs. 1 lit. f DSGVO beruht.",
        "Schreiben Sie dazu an studio@frame-no9.com.",
      ],
    },
    {
      heading: "13. Beschwerde bei einer Aufsichtsbehörde",
      paragraphs: [
        "Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO), insbesondere an Ihrem Aufenthaltsort, Ihrem Arbeitsplatz oder am Ort des mutmaßlichen Verstoßes. Für unseren Sitz in Baden-Württemberg ist dies:",
        "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg\nhttps://www.baden-wuerttemberg.datenschutz.de",
      ],
    },
    {
      heading: "14. Bereitstellung der Daten und automatisierte Entscheidungen",
      paragraphs: [
        "Sie sind nicht verpflichtet, uns Daten über das Formular zu geben. Ohne die Pflichtangaben kann das Formular jedoch nicht gesendet werden.",
        "Auf dieser Website findet keine automatisierte Entscheidungsfindung einschließlich Profiling im Sinne von Art. 22 DSGVO statt.",
      ],
    },
    {
      heading: "15. Stand und Sprachfassungen",
      paragraphs: [
        "Stand: Dezember 2026",
        "Diese Erklärung ist auf Deutsch, Englisch, Ukrainisch und Griechisch verfügbar. Wir passen sie an, wenn sich die Website oder die Datenverarbeitung ändert.",
      ],
    },
  ],
  en: [
    {
      heading: "1. Controller",
      paragraphs: [
        "FRAME NO. 9 | Creative Agency\nOwner: Elvis Latifi (sole proprietorship)\nGoldschmiedstr. 13\n88045 Friedrichshafen\nGermany",
        "Email: studio@frame-no9.com",
      ],
    },
    {
      heading: "2. Hosting and server logs (Vercel)",
      paragraphs: [
        "This website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA. When you open a page, your browser sends technically necessary data to Vercel's servers, in particular your IP address. The website cannot be delivered without this data.",
        "Server logs may contain in particular:\n• the time and the address requested, including its parameters\n• the status code and a technical request ID\n• the browser identification (user agent)\n• the server region and technical error messages",
        "The log messages that our contact form itself creates when sending fails contain nothing you entered in the form.",
        "The purpose is the delivery, stability and security of the website.",
        "Further information: https://vercel.com/legal/privacy-notice",
      ],
    },
    {
      heading: "3. Contact form and email delivery (Resend)",
      paragraphs: [
        "Through the contact form we process:\n• required details: name, email address, project type, project description\n• optional details: company, phone number\n• your confirmation that you have read the privacy policy",
        "Your browser also sends the page language, a random ID for the submission and the content of a hidden field that helps us detect automated submissions. These details are not part of the email we receive.",
        "The purpose is to handle your enquiry. The website does not store your enquiry in a database of its own. It is sent to our mailbox as an email through the service Resend. The provider is Plus Five Five, Inc., 2261 Market Street #5039, San Francisco, CA 94114, USA. Resend receives the details of your enquiry in the process.",
        "To prevent a retry from sending the same enquiry twice, we calculate a check value (hash) from the ID and the content. It is sent to Resend and held temporarily in the server's memory.",
        "Further information: https://resend.com/legal/privacy-policy",
      ],
    },
    {
      heading: "4. Protecting the form against abuse",
      paragraphs: [
        "To prevent mass submissions, we limit the number of requests per visitor. When the form is submitted, the server uses your IP address for this, or only its first part (/64) for IPv6, together with a counter. Requests are counted in ten-minute windows.",
        "This data is held in memory only. An expired entry is replaced on the next access, removed when space is needed, or deleted at the latest when the server process ends. The website does not write it to a database.",
      ],
    },
    {
      heading: "5. Contact by email and WhatsApp",
      paragraphs: [
        "If you email us, we process your address, the content of your message and the accompanying technical data in order to handle your request.",
        "The WhatsApp contact is a simple link. A connection to WhatsApp is only made once you click it. If you write to us there, we process your phone number, your profile name and the content of the chat. The provider in the European Region is WhatsApp Ireland Limited, which also processes data under its own responsibility. You can reach us by email or through the form instead.",
        "Further information: https://www.whatsapp.com/legal/privacy-policy-eea",
      ],
    },
    {
      heading: "6. Instagram and other external links",
      paragraphs: [
        "We link to our Instagram profile. No Instagram content, plugins or tracking pixels are embedded, so visiting our website does not send any data to Instagram. Once you click the link, the rules of the provider, Meta Platforms Ireland Limited, apply.",
        "Further information: https://privacycenter.instagram.com/policy",
        "With other external links, too, data is sent to the provider concerned only after you click.",
      ],
    },
    {
      heading: "7. Cookies and browser storage",
      paragraphs: [
        "Our website sets no cookies of its own and does not use localStorage. There are no analytics, advertising or tracking services.",
        "In your browser's sessionStorage we store only:\n• f9-pre: remembers that the opening animation has already been shown\n• locale-scroll: when you switch languages, the target address, the visible section and the position on the page, so that you can continue reading at the same place",
        "The second entry is removed when the new language version loads. The rest of sessionStorage is generally deleted when the tab is closed. We do not send these entries to our server.",
      ],
    },
    {
      heading: "8. Fonts, videos and images",
      paragraphs: [
        "Fonts, videos, images and scripts are delivered from our own domain at Vercel. No Google-hosted fonts, video platforms, maps or other third-party content are embedded. Loading these files involves the data described in section 2.",
      ],
    },
    {
      heading: "9. Legal bases",
      paragraphs: [
        "• delivery and security of the website, server logs: Art. 6(1)(f) GDPR. Our legitimate interest is stable and secure operation.\n• enquiries by form, email or WhatsApp about a possible assignment: Art. 6(1)(b) GDPR, where the enquiry comes from the data subject as a potential party to the contract\n• other enquiries: Art. 6(1)(f) GDPR. Our legitimate interest is answering them.\n• protecting the form against abuse: Art. 6(1)(f) GDPR. Our legitimate interest is preventing automated submissions.\n• statutory retention duties: Art. 6(1)(c) GDPR\n• sessionStorage: section 25(2) no. 2 of the German TDDDG",
        "The checkbox in the form only confirms that you have read the policy. It is not consent.",
      ],
    },
    {
      heading: "10. Recipients and transfers to third countries",
      paragraphs: [
        "The recipients are the service providers named above, Vercel and Resend, and the provider of our mailbox. Vercel and Resend are based in the USA, so your data may be processed there. According to Resend, it stores account data, including email metadata and logs, in the USA.",
        "For the USA, the European Commission has adopted an adequacy decision covering companies that participate in the EU-US Data Privacy Framework (Implementing Decision (EU) 2023/1795, Art. 45 GDPR). Vercel Inc. and Resend are shown as active in the official list of participants: https://www.dataprivacyframework.gov/list",
      ],
    },
    {
      heading: "11. Retention",
      paragraphs: [
        "We keep personal data only for as long as the purpose requires or statutory retention duties apply.",
        "We keep enquiries until they have been fully dealt with and no further questions are to be expected. If an enquiry leads to an assignment, we keep the related data for as long as it is needed to carry out the assignment, to meet statutory retention duties or to settle claims. We then delete it.",
        "How long server logs are kept at Vercel and delivery data at Resend depends on the rules of these providers and the settings of our accounts. For the data used to protect the form, see section 4.",
      ],
    },
    {
      heading: "12. Your rights",
      paragraphs: [
        "Subject to the statutory conditions, you have the right to:\n• access (Art. 15 GDPR)\n• rectification (Art. 16 GDPR)\n• erasure (Art. 17 GDPR)\n• restriction of processing (Art. 18 GDPR)\n• data portability (Art. 20 GDPR)\n• withdraw consent you have given, with effect for the future (Art. 7(3) GDPR)",
        "Right to object (Art. 21 GDPR): on grounds relating to your particular situation, you may object at any time to the processing of your data that is based on Art. 6(1)(f) GDPR.",
        "To do so, write to studio@frame-no9.com.",
      ],
    },
    {
      heading: "13. Complaint to a supervisory authority",
      paragraphs: [
        "You may lodge a complaint with a data protection supervisory authority (Art. 77 GDPR), in particular where you live, where you work or where the alleged infringement took place. For our location in Baden-Württemberg this is:",
        "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg\nhttps://www.baden-wuerttemberg.datenschutz.de",
      ],
    },
    {
      heading: "14. Provision of data and automated decisions",
      paragraphs: [
        "You are not obliged to give us data through the form. Without the required details, however, the form cannot be sent.",
        "This website does not carry out automated decision-making, including profiling, within the meaning of Art. 22 GDPR.",
      ],
    },
    {
      heading: "15. Date and language versions",
      paragraphs: [
        "Last updated: December 2026",
        "This policy is available in German, English, Ukrainian and Greek. We update it when the website or the data processing changes.",
      ],
    },
  ],
  uk: [
    {
      heading: "1. Контролер даних",
      paragraphs: [
        "FRAME NO. 9 | Creative Agency\nВласник: Elvis Latifi (одноосібне підприємство, Einzelunternehmen)\nGoldschmiedstr. 13\n88045 Friedrichshafen\nНімеччина",
        "E-mail: studio@frame-no9.com",
      ],
    },
    {
      heading: "2. Хостинг і журнали сервера (Vercel)",
      paragraphs: [
        "Цей сайт розміщено у Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, США. Коли ви відкриваєте сторінку, ваш браузер передає серверам Vercel технічно необхідні дані, зокрема IP-адресу. Без цих даних сайт неможливо показати.",
        "Журнали сервера можуть містити, зокрема:\n• час і запитану адресу разом з її параметрами\n• код відповіді та технічний ідентифікатор запиту\n• дані про браузер (User-Agent)\n• регіон сервера й технічні повідомлення про помилки",
        "Повідомлення, які сама контактна форма записує в журнал у разі помилки надсилання, не містять даних із форми.",
        "Мета — показ, стабільність і безпека сайту.",
        "Докладніше: https://vercel.com/legal/privacy-notice",
      ],
    },
    {
      heading: "3. Контактна форма та надсилання листів (Resend)",
      paragraphs: [
        "Через контактну форму ми обробляємо:\n• обов’язкові дані: ім’я, адресу електронної пошти, тип проєкту, опис проєкту\n• необов’язкові дані: компанію, номер телефону\n• підтвердження, що ви ознайомилися з політикою конфіденційності",
        "Браузер також передає мову сторінки, випадковий ідентифікатор надсилання та вміст прихованого поля, за яким ми розпізнаємо автоматичні надсилання. Ці дані не входять до листа, який ми отримуємо.",
        "Мета — опрацювання вашого запиту. Сайт не зберігає запит у власній базі даних. Він надходить на нашу скриньку електронним листом через сервіс Resend. Постачальник — Plus Five Five, Inc., 2261 Market Street #5039, San Francisco, CA 94114, США. При цьому Resend отримує дані вашого запиту.",
        "Щоб повторна спроба не надіслала той самий запит двічі, ми обчислюємо контрольне значення (хеш) з ідентифікатора та вмісту. Воно передається Resend і тимчасово зберігається в оперативній пам’яті сервера.",
        "Докладніше: https://resend.com/legal/privacy-policy",
      ],
    },
    {
      heading: "4. Захист форми від зловживань",
      paragraphs: [
        "Щоб запобігти масовим надсиланням, ми обмежуємо кількість запитів від одного відвідувача. Для цього під час надсилання форми сервер використовує вашу IP-адресу, а для IPv6 — лише її першу частину (/64), разом із лічильником. Запити рахуються за проміжки в десять хвилин.",
        "Ці дані містяться лише в оперативній пам’яті. Прострочений запис замінюється під час наступного звернення, видаляється, коли потрібне місце, або щонайпізніше після завершення серверного процесу. Сайт не записує їх у базу даних.",
      ],
    },
    {
      heading: "5. Зв’язок електронною поштою та через WhatsApp",
      paragraphs: [
        "Якщо ви пишете нам на електронну пошту, ми обробляємо вашу адресу, вміст повідомлення та супровідні технічні дані, щоб опрацювати ваше звернення.",
        "Контакт у WhatsApp — це звичайне посилання. З’єднання з WhatsApp встановлюється лише після натискання. Якщо ви пишете нам там, ми обробляємо ваш номер телефону, ім’я профілю та вміст чату. Постачальник у Європейському регіоні — WhatsApp Ireland Limited, який також обробляє дані під власну відповідальність. Натомість ви можете написати нам на пошту або через форму.",
        "Докладніше: https://www.whatsapp.com/legal/privacy-policy-eea",
      ],
    },
    {
      heading: "6. Instagram та інші зовнішні посилання",
      paragraphs: [
        "Ми посилаємося на наш профіль в Instagram. На сайті немає вбудованого вмісту, плагінів чи пікселів відстеження Instagram, тому під час відвідування сайту дані до Instagram не передаються. Після натискання діють правила постачальника — Meta Platforms Ireland Limited.",
        "Докладніше: https://privacycenter.instagram.com/policy",
        "За іншими зовнішніми посиланнями дані також передаються відповідному постачальнику лише після натискання.",
      ],
    },
    {
      heading: "7. Файли cookie та сховище браузера",
      paragraphs: [
        "Наш сайт не встановлює власних файлів cookie і не використовує localStorage. Служб аналітики, реклами чи відстеження немає.",
        "У sessionStorage вашого браузера ми зберігаємо лише:\n• f9-pre: позначку, що початкову анімацію вже показано\n• locale-scroll: під час зміни мови — цільову адресу, видимий розділ і позицію на сторінці, щоб ви могли продовжити читання з того самого місця",
        "Другий запис видаляється, коли завантажується нова мовна версія. Решта sessionStorage зазвичай видаляється після закриття вкладки. Ми не передаємо ці записи на наш сервер.",
      ],
    },
    {
      heading: "8. Шрифти, відео та зображення",
      paragraphs: [
        "Шрифти, відео, зображення та скрипти завантажуються з нашого власного домену у Vercel. Шрифти із серверів Google, відеоплатформи, карти чи інший сторонній вміст не вбудовано. Під час завантаження цих файлів обробляються дані, описані в розділі 2.",
      ],
    },
    {
      heading: "9. Правові підстави",
      paragraphs: [
        "• показ і безпека сайту, журнали сервера: ст. 6(1)(f) GDPR. Наш законний інтерес — стабільна й безпечна робота.\n• запити через форму, електронну пошту або WhatsApp щодо можливого замовлення: ст. 6(1)(b) GDPR, якщо запит надходить від самого суб’єкта даних як можливої сторони договору\n• інші запити: ст. 6(1)(f) GDPR. Наш законний інтерес — відповісти на них.\n• захист форми від зловживань: ст. 6(1)(f) GDPR. Наш законний інтерес — запобігання автоматичним надсиланням.\n• законодавчі обов’язки щодо зберігання: ст. 6(1)(c) GDPR\n• sessionStorage: § 25 абз. 2 № 2 німецького закону TDDDG",
        "Позначка у формі лише підтверджує ознайомлення. Вона не є згодою.",
      ],
    },
    {
      heading: "10. Одержувачі та передача до третіх країн",
      paragraphs: [
        "Одержувачами є названі постачальники послуг Vercel і Resend, а також постачальник нашої поштової скриньки. Vercel і Resend розташовані у США, тому ваші дані можуть оброблятися там. За інформацією Resend, дані облікового запису, зокрема метадані листів і журнали, зберігаються у США.",
        "Для США діє рішення Європейської комісії про належний рівень захисту щодо компаній, які беруть участь у EU-US Data Privacy Framework (Імплементаційне рішення (ЄС) 2023/1795, ст. 45 GDPR). Vercel Inc. і Resend зазначені як активні в офіційному списку учасників: https://www.dataprivacyframework.gov/list",
      ],
    },
    {
      heading: "11. Строк зберігання",
      paragraphs: [
        "Ми зберігаємо персональні дані лише стільки, скільки потрібно для відповідної мети або скільки вимагають законодавчі строки зберігання.",
        "Ми зберігаємо запити, доки їх не буде повністю опрацьовано й не очікуватиметься додаткових запитань. Якщо запит приводить до замовлення, ми зберігаємо пов’язані дані стільки, скільки потрібно для його виконання, дотримання законодавчих строків зберігання або врегулювання вимог. Після цього ми їх видаляємо.",
        "Строк зберігання журналів сервера у Vercel і даних про надсилання в Resend залежить від правил цих постачальників і налаштувань наших облікових записів. Про дані для захисту форми див. розділ 4.",
      ],
    },
    {
      heading: "12. Ваші права",
      paragraphs: [
        "За умов, визначених законом, ви маєте право на:\n• доступ до даних (ст. 15 GDPR)\n• виправлення (ст. 16 GDPR)\n• видалення (ст. 17 GDPR)\n• обмеження обробки (ст. 18 GDPR)\n• перенесення даних (ст. 20 GDPR)\n• відкликання наданої згоди на майбутнє (ст. 7(3) GDPR)",
        "Право на заперечення (ст. 21 GDPR): з причин, пов’язаних з вашою особливою ситуацією, ви можете будь-коли заперечити проти обробки ваших даних, що ґрунтується на ст. 6(1)(f) GDPR.",
        "Для цього напишіть на studio@frame-no9.com.",
      ],
    },
    {
      heading: "13. Скарга до наглядового органу",
      paragraphs: [
        "Ви можете подати скаргу до наглядового органу із захисту даних (ст. 77 GDPR), зокрема за місцем проживання, роботи або ймовірного порушення. Для нашого місцезнаходження в Баден-Вюртемберзі це:",
        "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg\nhttps://www.baden-wuerttemberg.datenschutz.de",
      ],
    },
    {
      heading: "14. Надання даних та автоматизовані рішення",
      paragraphs: [
        "Ви не зобов’язані надавати нам дані через форму. Проте без обов’язкових даних форму неможливо надіслати.",
        "На цьому сайті не застосовується автоматизоване ухвалення рішень, зокрема профілювання, у розумінні ст. 22 GDPR.",
      ],
    },
    {
      heading: "15. Дата та мовні версії",
      paragraphs: [
        "Редакція: грудень 2026 року",
        "Ця політика доступна німецькою, англійською, українською та грецькою мовами. Ми оновлюємо її, коли змінюється сайт або обробка даних.",
      ],
    },
  ],
  el: [
    {
      heading: "1. Υπεύθυνος επεξεργασίας",
      paragraphs: [
        "FRAME NO. 9 | Creative Agency\nΙδιοκτήτης: Elvis Latifi (ατομική επιχείρηση, Einzelunternehmen)\nGoldschmiedstr. 13\n88045 Friedrichshafen\nΓερμανία",
        "E-mail: studio@frame-no9.com",
      ],
    },
    {
      heading: "2. Φιλοξενία και αρχεία καταγραφής (Vercel)",
      paragraphs: [
        "Ο ιστότοπος φιλοξενείται από τη Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, ΗΠΑ. Όταν ανοίγετε μια σελίδα, το πρόγραμμα περιήγησης στέλνει στους διακομιστές της Vercel τεχνικά απαραίτητα δεδομένα, ιδίως τη διεύθυνση IP σας. Χωρίς αυτά ο ιστότοπος δεν μπορεί να εμφανιστεί.",
        "Τα αρχεία καταγραφής του διακομιστή μπορεί να περιέχουν ιδίως:\n• τον χρόνο και τη διεύθυνση που ζητήθηκε, μαζί με τις παραμέτρους της\n• τον κωδικό κατάστασης και ένα τεχνικό αναγνωριστικό του αιτήματος\n• την ταυτότητα του προγράμματος περιήγησης (User-Agent)\n• την περιοχή του διακομιστή και τεχνικά μηνύματα σφάλματος",
        "Τα μηνύματα που καταγράφει η ίδια η φόρμα επικοινωνίας όταν αποτυγχάνει η αποστολή δεν περιέχουν στοιχεία από τη φόρμα.",
        "Σκοπός είναι η προβολή, η σταθερότητα και η ασφάλεια του ιστότοπου.",
        "Περισσότερες πληροφορίες: https://vercel.com/legal/privacy-notice",
      ],
    },
    {
      heading: "3. Φόρμα επικοινωνίας και αποστολή e-mail (Resend)",
      paragraphs: [
        "Μέσω της φόρμας επικοινωνίας επεξεργαζόμαστε:\n• υποχρεωτικά στοιχεία: όνομα, διεύθυνση e-mail, είδος έργου, περιγραφή έργου\n• προαιρετικά στοιχεία: εταιρεία, αριθμό τηλεφώνου\n• την επιβεβαίωση ότι έχετε διαβάσει την πολιτική απορρήτου",
        "Το πρόγραμμα περιήγησης στέλνει επίσης τη γλώσσα της σελίδας, ένα τυχαίο αναγνωριστικό της αποστολής και το περιεχόμενο ενός κρυφού πεδίου με το οποίο εντοπίζουμε αυτοματοποιημένες αποστολές. Αυτά δεν περιλαμβάνονται στο e-mail που λαμβάνουμε.",
        "Σκοπός είναι η διεκπεραίωση του αιτήματός σας. Ο ιστότοπος δεν αποθηκεύει το αίτημα σε δική του βάση δεδομένων. Αποστέλλεται ως e-mail στο γραμματοκιβώτιό μας μέσω της υπηρεσίας Resend. Πάροχος είναι η Plus Five Five, Inc., 2261 Market Street #5039, San Francisco, CA 94114, ΗΠΑ. Η Resend λαμβάνει έτσι τα στοιχεία του αιτήματός σας.",
        "Για να μη σταλεί το ίδιο αίτημα δύο φορές σε νέα προσπάθεια, υπολογίζουμε μια τιμή ελέγχου (hash) από το αναγνωριστικό και το περιεχόμενο. Διαβιβάζεται στη Resend και διατηρείται προσωρινά στη μνήμη του διακομιστή.",
        "Περισσότερες πληροφορίες: https://resend.com/legal/privacy-policy",
      ],
    },
    {
      heading: "4. Προστασία της φόρμας από κατάχρηση",
      paragraphs: [
        "Για να αποτρέψουμε μαζικές αποστολές, περιορίζουμε τον αριθμό αιτημάτων ανά επισκέπτη. Κατά την υποβολή της φόρμας ο διακομιστής χρησιμοποιεί γι’ αυτό τη διεύθυνση IP σας, ή μόνο το πρώτο τμήμα της (/64) για IPv6, μαζί με έναν μετρητή. Τα αιτήματα μετρώνται σε διαστήματα δέκα λεπτών.",
        "Τα δεδομένα αυτά βρίσκονται μόνο στη μνήμη. Μια εγγραφή που έληξε αντικαθίσταται στην επόμενη πρόσβαση, αφαιρείται όταν χρειάζεται χώρος ή διαγράφεται το αργότερο με τον τερματισμό της διεργασίας του διακομιστή. Ο ιστότοπος δεν τα γράφει σε βάση δεδομένων.",
      ],
    },
    {
      heading: "5. Επικοινωνία μέσω e-mail και WhatsApp",
      paragraphs: [
        "Αν μας στείλετε e-mail, επεξεργαζόμαστε τη διεύθυνσή σας, το περιεχόμενο του μηνύματος και τα συνοδευτικά τεχνικά δεδομένα για να διεκπεραιώσουμε το αίτημά σας.",
        "Η επαφή μέσω WhatsApp είναι ένας απλός σύνδεσμος. Σύνδεση με το WhatsApp γίνεται μόνο αφού τον πατήσετε. Αν μας γράψετε εκεί, επεξεργαζόμαστε τον αριθμό τηλεφώνου, το όνομα προφίλ και το περιεχόμενο της συνομιλίας. Πάροχος στην Ευρωπαϊκή Περιοχή είναι η WhatsApp Ireland Limited, η οποία επεξεργάζεται δεδομένα και με δική της ευθύνη. Εναλλακτικά μπορείτε να μας γράψετε με e-mail ή μέσω της φόρμας.",
        "Περισσότερες πληροφορίες: https://www.whatsapp.com/legal/privacy-policy-eea",
      ],
    },
    {
      heading: "6. Instagram και άλλοι εξωτερικοί σύνδεσμοι",
      paragraphs: [
        "Παραπέμπουμε με σύνδεσμο στο προφίλ μας στο Instagram. Δεν έχουν ενσωματωθεί περιεχόμενο, πρόσθετα ή εικονοστοιχεία παρακολούθησης του Instagram, επομένως η επίσκεψη στον ιστότοπό μας δεν στέλνει δεδομένα στο Instagram. Αφού πατήσετε τον σύνδεσμο, ισχύουν οι κανόνες του παρόχου Meta Platforms Ireland Limited.",
        "Περισσότερες πληροφορίες: https://privacycenter.instagram.com/policy",
        "Και στους άλλους εξωτερικούς συνδέσμους, δεδομένα στέλνονται στον εκάστοτε πάροχο μόνο αφού τους πατήσετε.",
      ],
    },
    {
      heading: "7. Cookies και αποθήκευση στο πρόγραμμα περιήγησης",
      paragraphs: [
        "Ο ιστότοπός μας δεν τοποθετεί δικά του cookies και δεν χρησιμοποιεί localStorage. Δεν υπάρχουν υπηρεσίες ανάλυσης, διαφήμισης ή παρακολούθησης.",
        "Στο sessionStorage του προγράμματος περιήγησης αποθηκεύουμε μόνο:\n• f9-pre: ότι η αρχική κίνηση έχει ήδη προβληθεί\n• locale-scroll: κατά την αλλαγή γλώσσας, τη διεύθυνση προορισμού, την ορατή ενότητα και τη θέση στη σελίδα, ώστε να συνεχίσετε την ανάγνωση από το ίδιο σημείο",
        "Η δεύτερη εγγραφή αφαιρείται όταν φορτωθεί η νέα γλωσσική έκδοση. Το υπόλοιπο sessionStorage διαγράφεται συνήθως με το κλείσιμο της καρτέλας. Δεν στέλνουμε αυτές τις εγγραφές στον διακομιστή μας.",
      ],
    },
    {
      heading: "8. Γραμματοσειρές, βίντεο και εικόνες",
      paragraphs: [
        "Οι γραμματοσειρές, τα βίντεο, οι εικόνες και τα σενάρια παρέχονται από τον δικό μας τομέα στη Vercel. Δεν έχουν ενσωματωθεί γραμματοσειρές από διακομιστές της Google, πλατφόρμες βίντεο, χάρτες ή άλλο περιεχόμενο τρίτων. Κατά τη φόρτωση αυτών των αρχείων προκύπτουν τα δεδομένα της ενότητας 2.",
      ],
    },
    {
      heading: "9. Νομικές βάσεις",
      paragraphs: [
        "• προβολή και ασφάλεια του ιστότοπου, αρχεία καταγραφής: άρθρο 6 παρ. 1 στοιχ. στ΄ ΓΚΠΔ. Έννομο συμφέρον μας είναι η σταθερή και ασφαλής λειτουργία.\n• αιτήματα μέσω φόρμας, e-mail ή WhatsApp για πιθανή ανάθεση: άρθρο 6 παρ. 1 στοιχ. β΄ ΓΚΠΔ, εφόσον το αίτημα προέρχεται από το ίδιο το υποκείμενο των δεδομένων ως πιθανό συμβαλλόμενο μέρος\n• λοιπά αιτήματα: άρθρο 6 παρ. 1 στοιχ. στ΄ ΓΚΠΔ. Έννομο συμφέρον μας είναι η απάντησή τους.\n• προστασία της φόρμας από κατάχρηση: άρθρο 6 παρ. 1 στοιχ. στ΄ ΓΚΠΔ. Έννομο συμφέρον μας είναι η αποτροπή αυτοματοποιημένων αποστολών.\n• νόμιμες υποχρεώσεις τήρησης: άρθρο 6 παρ. 1 στοιχ. γ΄ ΓΚΠΔ\n• sessionStorage: § 25 παρ. 2 αρ. 2 του γερμανικού νόμου TDDDG",
        "Το πλαίσιο επιλογής στη φόρμα επιβεβαιώνει μόνο ότι διαβάσατε την πολιτική. Δεν αποτελεί συγκατάθεση.",
      ],
    },
    {
      heading: "10. Αποδέκτες και διαβίβαση σε τρίτες χώρες",
      paragraphs: [
        "Αποδέκτες είναι οι πάροχοι Vercel και Resend που αναφέρονται παραπάνω, καθώς και ο πάροχος του γραμματοκιβωτίου μας. Η Vercel και η Resend εδρεύουν στις ΗΠΑ, επομένως τα δεδομένα σας μπορεί να υποβληθούν σε επεξεργασία εκεί. Σύμφωνα με τη Resend, τα δεδομένα λογαριασμού, μαζί με τα μεταδεδομένα e-mail και τα αρχεία καταγραφής, αποθηκεύονται στις ΗΠΑ.",
        "Για τις ΗΠΑ ισχύει απόφαση επάρκειας της Ευρωπαϊκής Επιτροπής για τις εταιρείες που συμμετέχουν στο EU-US Data Privacy Framework (εκτελεστική απόφαση (ΕΕ) 2023/1795, άρθρο 45 ΓΚΠΔ). Η Vercel Inc. και η Resend εμφανίζονται ως ενεργές στον επίσημο κατάλογο συμμετεχόντων: https://www.dataprivacyframework.gov/list",
      ],
    },
    {
      heading: "11. Διάρκεια αποθήκευσης",
      paragraphs: [
        "Διατηρούμε προσωπικά δεδομένα μόνο για όσο απαιτεί ο εκάστοτε σκοπός ή για όσο ισχύουν νόμιμες υποχρεώσεις τήρησης.",
        "Διατηρούμε τα αιτήματα μέχρι να διεκπεραιωθούν πλήρως και να μην αναμένονται άλλες ερωτήσεις. Αν προκύψει ανάθεση, διατηρούμε τα σχετικά δεδομένα για όσο χρειάζεται για την εκτέλεσή της, την τήρηση νόμιμων υποχρεώσεων διατήρησης ή τη διευθέτηση αξιώσεων. Έπειτα τα διαγράφουμε.",
        "Το πόσο διατηρούνται τα αρχεία καταγραφής στη Vercel και τα δεδομένα αποστολής στη Resend εξαρτάται από τους κανόνες αυτών των παρόχων και τις ρυθμίσεις των λογαριασμών μας. Για τα δεδομένα προστασίας της φόρμας δείτε την ενότητα 4.",
      ],
    },
    {
      heading: "12. Τα δικαιώματά σας",
      paragraphs: [
        "Με τις προϋποθέσεις του νόμου έχετε δικαίωμα:\n• πρόσβασης (άρθρο 15 ΓΚΠΔ)\n• διόρθωσης (άρθρο 16 ΓΚΠΔ)\n• διαγραφής (άρθρο 17 ΓΚΠΔ)\n• περιορισμού της επεξεργασίας (άρθρο 18 ΓΚΠΔ)\n• φορητότητας των δεδομένων (άρθρο 20 ΓΚΠΔ)\n• ανάκλησης συγκατάθεσης που έχετε δώσει, με ισχύ για το μέλλον (άρθρο 7 παρ. 3 ΓΚΠΔ)",
        "Δικαίωμα εναντίωσης (άρθρο 21 ΓΚΠΔ): για λόγους που σχετίζονται με την ιδιαίτερη κατάστασή σας μπορείτε να αντιταχθείτε οποτεδήποτε στην επεξεργασία των δεδομένων σας που βασίζεται στο άρθρο 6 παρ. 1 στοιχ. στ΄ ΓΚΠΔ.",
        "Για τον σκοπό αυτό γράψτε στο studio@frame-no9.com.",
      ],
    },
    {
      heading: "13. Καταγγελία σε εποπτική αρχή",
      paragraphs: [
        "Μπορείτε να υποβάλετε καταγγελία σε εποπτική αρχή προστασίας δεδομένων (άρθρο 77 ΓΚΠΔ), ιδίως στον τόπο διαμονής ή εργασίας σας ή στον τόπο της εικαζόμενης παράβασης. Για την έδρα μας στη Βάδη-Βυρτεμβέργη αρμόδια είναι:",
        "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg\nhttps://www.baden-wuerttemberg.datenschutz.de",
      ],
    },
    {
      heading: "14. Παροχή δεδομένων και αυτοματοποιημένες αποφάσεις",
      paragraphs: [
        "Δεν είστε υποχρεωμένοι να μας δώσετε δεδομένα μέσω της φόρμας. Χωρίς τα υποχρεωτικά στοιχεία, όμως, η φόρμα δεν μπορεί να σταλεί.",
        "Στον ιστότοπο δεν γίνεται αυτοματοποιημένη λήψη αποφάσεων, συμπεριλαμβανομένης της κατάρτισης προφίλ, κατά την έννοια του άρθρου 22 ΓΚΠΔ.",
      ],
    },
    {
      heading: "15. Ημερομηνία και γλωσσικές εκδόσεις",
      paragraphs: [
        "Τελευταία ενημέρωση: Δεκέμβριος 2026",
        "Η πολιτική αυτή διατίθεται στα γερμανικά, αγγλικά, ουκρανικά και ελληνικά. Την ενημερώνουμε όταν αλλάζει ο ιστότοπος ή η επεξεργασία δεδομένων.",
      ],
    },
  ],
};
