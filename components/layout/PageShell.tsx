import { Motion } from "@/components/animation/Motion";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

/** Frame shared by every page: animations, header and footer. */
export function PageShell({
  locale,
  path = "",
  children,
}: {
  locale: Locale;
  /** Sub-path of the page (e.g. "/portfolio"); empty on the home page. */
  path?: string;
  children: React.ReactNode;
}) {
  const t = getMessages(locale);
  return (
    <Motion>
      <Header
        locale={locale}
        path={path}
        labels={{
          nav: t.nav,
          pricing: t.pricing.nav,
          menu: t.menu,
          close: t.close,
          language: t.language,
          request: t.request,
        }}
      />
      {/* Zero-height anchor: keeps the header solid and gives the footer's "back to top" a target.
          On the home page the hero is #top. */}
      {path && <div id="top" />}
      {children}
      <Footer t={t} locale={locale} />
    </Motion>
  );
}
