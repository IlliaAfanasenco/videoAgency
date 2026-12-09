import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/i18n";
import { Logo } from "@/components/ui/Logo";
import { ContactLinks } from "@/components/ui/ContactLinks";

export function Footer({ t, locale }: { t: Messages; locale: Locale }) {
  const base = `/${locale}`;
  return (
    <footer className="border-t border-white/10 py-10 lg:py-14">
      <div className="container-x grid gap-10 md:grid-cols-[1.6fr_1fr_auto]">
        <div>
          <a href={base} aria-label="FRAME NO. 9 Home">
            <Logo variant="stack" />
          </a>
          <p className="mt-5 text-[10px] tracking-[.2em] text-white/45">
            CREATIVE AGENCY
          </p>
          <p lang="de" className="mt-6 text-sm text-white/65">
            Wir machen Geschichten sichtbar.
          </p>
        </div>
        <nav aria-label={t.footer.navLabel} className="text-sm text-white/65">
          <ul className="space-y-1">
            <li>
              <a
                href={`${base}/impressum`}
                lang="de"
                className="inline-flex min-h-11 items-center transition hover:text-white"
              >
                Impressum
              </a>
            </li>
            <li>
              <a
                href={`${base}/datenschutz`}
                lang="de"
                className="inline-flex min-h-11 items-center transition hover:text-white"
              >
                Datenschutz
              </a>
            </li>
            <li>
              <a
                href={`${base}#contact`}
                lang="de"
                className="inline-flex min-h-11 items-center transition hover:text-white"
              >
                Kontakt
              </a>
            </li>
          </ul>
        </nav>
        <ul className="space-y-1 text-sm text-white/65">
          <ContactLinks
            instagramLabel={t.contact.instagram}
            whatsappNote={t.contact.whatsappNote}
          />
        </ul>
      </div>
      <div className="container-x mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[10px] text-white/40">
          <p lang="en">
            © 2026 FRAME NO. 9 | Creative Agency
            <br />
            All rights reserved.
          </p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center hover:text-white"
          >
            {t.footer.top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
