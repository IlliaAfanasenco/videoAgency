import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/locales";
import { Heading } from "@/components/ui/SectionLabel";
import { linkify } from "@/components/sections/ImpressumPage";
import { policyApproval, type PolicySection } from "@/data/datenschutz";

/** Privacy policy. The text and its approval status live in data/datenschutz.ts. */
export function LegalPage({
  t,
  locale,
  title,
  sections,
}: {
  t: Messages;
  locale: Locale;
  title: string;
  sections: PolicySection[];
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      // Not shown to visitors: `npm run preflight` refuses production while this attribute is in the page.
      {...(policyApproval ? {} : { "data-legal-draft": "" })}
      className="container-x pb-16 pt-(--page-top)"
    >
      <div className="mx-auto max-w-[900px]">
        {/* The smallest phones need a smaller size: "Datenschutzerklärung" is one long word. */}
        <Heading
          as="h1"
          className="text-[clamp(2.2rem,5vw,4.5rem)] max-[359px]:text-[2rem]"
        >
          {title}
        </Heading>
        <div className="mt-12 divide-y divide-white/12 border-y border-white/12">
          {sections.map((s) => (
            <section key={s.heading} className="py-6 sm:py-8">
              <h2 className="text-lg font-light sm:text-xl">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p
                  key={p}
                  className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-white/65"
                >
                  {linkify(p)}
                </p>
              ))}
            </section>
          ))}
        </div>
        <a
          href={`/${locale}`}
          className="mt-10 inline-flex min-h-11 items-center text-sm text-white/70 hover:text-white"
        >
          ← {t.legal.back}
        </a>
      </div>
    </main>
  );
}
