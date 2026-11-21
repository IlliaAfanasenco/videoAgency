import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/i18n";
import { services, serviceHref } from "@/data/services";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { ServiceCard } from "@/components/ui/ServiceCard";

// Editorial composition on desktop: three rows of alternating wide/narrow cards (7/5, 5/7, 7/5);
// the right-hand card of each row is offset downwards. Stacked, full-size cards below lg.
const layout = [
  "lg:col-span-7 lg:h-[600px]",
  "lg:col-span-5 lg:h-[600px] lg:mt-16",
  "lg:col-span-5 lg:h-[540px]",
  "lg:col-span-7 lg:h-[540px] lg:mt-16",
  "lg:col-span-7 lg:h-[600px]",
  "lg:col-span-5 lg:h-[600px] lg:mt-16",
];

export function ServicesSection({
  t,
  locale,
}: {
  t: Messages;
  locale: Locale;
}) {
  return (
    <section id="services" className="container-x py-(--section-y)">
      <div data-reveal className="mb-(--section-head-gap)">
        <SectionLabel index={2}>{t.services.label}</SectionLabel>
        <Heading>{t.services.title}</Heading>
      </div>
      <div className="group/grid grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">
        {services.map((service, i) => (
          <ServiceCard
            key={service.id}
            service={service}
            index={i}
            locale={locale}
            href={serviceHref(service, locale)}
            more={t.services.more}
            className={`h-[440px] sm:h-[520px] ${layout[i]}`}
          />
        ))}
      </div>
      <div className="mt-10 lg:mt-12">
        <Button href={`/${locale}/pricing`}>{t.pricing.link}</Button>
      </div>
    </section>
  );
}
