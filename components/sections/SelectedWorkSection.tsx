import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/i18n";
import { getCases } from "@/data/cases";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { CaseCard } from "@/components/work/CaseCard";
import { CaseSlider } from "@/components/work/CaseSlider";
import { Button } from "@/components/ui/Button";

export function SelectedWorkSection({
  t,
  locale,
}: {
  t: Messages;
  locale: Locale;
}) {
  const cases = getCases();
  return (
    <section
      id="projects"
      className="bg-[linear-gradient(180deg,transparent_0%,rgba(255,255,255,.022)_18%,rgba(255,255,255,.022)_82%,transparent_100%)] py-(--section-y)"
    >
      <div className="container-x">
        <div data-reveal className="mb-6 sm:mb-8 lg:mb-(--section-head-gap)">
          <SectionLabel index={3}>{t.work.label}</SectionLabel>
          <Heading>{t.work.title}</Heading>
          <p className="mt-4 hidden max-w-xl text-sm leading-7 text-white/60 sm:block sm:text-base sm:leading-8">
            {t.work.cases.intro}
          </p>
        </div>
        {cases.length > 0 ? (
          <CaseSlider label={t.work.label}>
            {cases.map((item, i) => (
              <li
                key={item.slug}
                className="w-[86%] shrink-0 snap-start transition duration-500 ease-out max-lg:data-[dim]:opacity-60 max-lg:motion-safe:data-[dim]:scale-[.97] sm:w-[72%] md:w-[62%] lg:w-auto"
              >
                <CaseCard item={item} index={i} locale={locale} t={t} />
              </li>
            ))}
          </CaseSlider>
        ) : (
          <p className="border border-white/10 px-6 py-12 text-sm text-white/55 lg:py-16">
            {t.work.empty}
          </p>
        )}
        <p className="mt-8 text-[10px] uppercase lg:mt-12 tracking-[.18em] text-white/40">
          {t.work.cases.note}
        </p>
        <div className="mt-6">
          <Button href={`/${locale}/portfolio`}>{t.work.action}</Button>
        </div>
      </div>
    </section>
  );
}
