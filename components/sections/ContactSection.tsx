import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/locales";
import { getContactPrefill } from "@/lib/pricing-view";
import { contactInfo } from "@/data/contact";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { ContactForm } from "@/components/ui/ContactForm";
import { ContactLinks, WhatsAppIcon } from "@/components/ui/ContactLinks";

export function ContactSection({ t, locale }: { t: Messages; locale: Locale }) {
  return (
    <section
      id="contact"
      className="container-x grid gap-12 py-(--section-y) lg:grid-cols-[1fr_1fr] lg:gap-24"
    >
      <div data-reveal>
        <SectionLabel index={6}>{t.nav.contact}</SectionLabel>
        <Heading className="text-[clamp(2.4rem,5.2vw,5.4rem)]">
          {t.contact.title}
        </Heading>
        <p className="mt-8 max-w-md text-base leading-8 text-white/65">
          {t.contact.text}
        </p>
        <div className="mt-10 border-t border-white/12 pt-6 text-sm">
          <p className="mb-3 text-[10px] tracking-[.2em] text-white/50">
            {t.contact.direct.toUpperCase()}
          </p>
          <ul className="space-y-1">
            <ContactLinks
              instagramLabel={t.contact.instagram}
              whatsappNote={t.contact.whatsappNote}
            />
          </ul>
          <a
            href={contactInfo.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-3 rounded-full border border-white/30 px-6 py-3 text-xs transition duration-300 hover:border-gold hover:text-gold"
          >
            <WhatsAppIcon />
            {t.contact.whatsappButton}
          </a>
        </div>
      </div>
      {/* id: target of the floating CTA (scroll-padding on <html> keeps it clear of the header).
          Kept outside the data-reveal wrapper so its position is not offset by the reveal transform. */}
      <div id="contact-form" tabIndex={-1} className="outline-none">
        <div data-reveal>
          <ContactForm
            labels={t.contact.form}
            locale={locale}
            prefill={getContactPrefill(locale, t.pricing.requestPrefix)}
          />
        </div>
      </div>
    </section>
  );
}
