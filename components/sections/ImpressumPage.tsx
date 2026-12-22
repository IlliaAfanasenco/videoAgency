import type { Locale } from "@/lib/locales";
import { impressum } from "@/data/impressum";
import { contactInfo } from "@/data/contact";
import { WhatsAppIcon } from "@/components/ui/ContactLinks";
import { Fragment } from "react";
import { Heading } from "@/components/ui/SectionLabel";

const { whatsapp } = contactInfo;
const LINK = new RegExp(
  `(https?://[^\\s]+|[\\w.+-]+@[\\w-]+\\.[\\w.-]+|${whatsapp.display.replace("+", "\\+")})`,
  "g",
);

/** Turns URLs, e-mail addresses and the WhatsApp number into links. Shared by both legal pages. */
export function linkify(text: string) {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const isPhone = part === whatsapp.display;
    const href = isPhone
      ? whatsapp.url
      : part.includes("@")
        ? `mailto:${part}`
        : part;
    return (
      <a
        key={i}
        href={href}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="underline decoration-white/30 underline-offset-4 transition hover:text-white"
      >
        {isPhone && (
          <span className="mr-1.5 inline-block align-[-3px]">
            <WhatsAppIcon />
          </span>
        )}
        {part}
      </a>
    );
  });
}

/** Impressum is always German, regardless of the selected site language. */
export function ImpressumPage({ locale }: { locale: Locale }) {
  const { title, sections } = impressum;
  return (
    <main
      id="main-content"
      tabIndex={-1}
      lang="de"
      className="container-x pb-16 pt-(--page-top)"
    >
      <div className="mx-auto max-w-[900px]">
        <Heading as="h1" className="text-[clamp(2.2rem,5vw,4.5rem)]">
          {title}
        </Heading>
        {sections.length === 0 ? (
          <p
            data-legal-draft
            className="mt-10 inline-block border border-amber-200/50 px-3 py-1.5 text-[10px] tracking-[.18em] text-amber-100/90"
          >
            ENTWURF · TEXT WIRD VOM BETREIBER ERGÄNZT
          </p>
        ) : (
          <div className="mt-12 divide-y divide-white/12 border-y border-white/12">
            {sections.map((s, i) => (
              <section key={s.heading ?? i} className="py-6 sm:py-8">
                {s.heading && (
                  <h2 className="text-lg font-light sm:text-xl">{s.heading}</h2>
                )}
                {s.paragraphs.map((p, j) => (
                  <p
                    key={j}
                    className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-white/65 first:mt-0"
                  >
                    {linkify(p)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        )}
        <a
          href={`/${locale}`}
          lang="de"
          className="mt-10 inline-flex min-h-11 items-center text-sm text-white/70 hover:text-white"
        >
          ← Zur Startseite
        </a>
      </div>
    </main>
  );
}
