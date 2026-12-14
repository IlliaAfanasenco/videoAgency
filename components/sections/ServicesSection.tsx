import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/locales";
import { services, portfolioHref } from "@/data/services";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { ServiceCard } from "@/components/ui/ServiceCard";

// Editorial composition. Every card keeps the aspect ratio of its film (9:16 or 16:9), so the frames are
// combined into two compact blocks whose heights match: from xl up, block A = portrait | portrait | two stacked
// landscapes (items 1-4) and block B = two stacked landscapes | portrait | portrait (items 5-8). The column
// ratio 365:365:550 makes two stacked 16:9 frames exactly as tall as one 9:16 frame, so nothing is left empty.
// md-xl: two columns (portrait cards side by side, landscape cards full width). Below md: one column.
const blocks = [
  {
    grid: "xl:grid-cols-[365fr_365fr_550fr] xl:grid-rows-2",
    cards: [
      "xl:col-start-1 xl:row-span-2",
      "xl:col-start-2 xl:row-span-2",
      "xl:col-start-3 xl:row-start-1",
      "xl:col-start-3 xl:row-start-2",
    ],
  },
  {
    grid: "xl:grid-cols-[550fr_365fr_365fr] xl:grid-rows-2",
    cards: [
      "xl:col-start-1 xl:row-start-1",
      "xl:col-start-2 xl:row-span-2",
      "xl:col-start-3 xl:row-span-2",
      "xl:col-start-1 xl:row-start-2",
    ],
  },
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
        <SectionLabel index={1}>{t.services.label}</SectionLabel>
        <Heading>{t.services.title}</Heading>
      </div>
      <div className="group/grid flex flex-col gap-10 md:gap-8">
        {blocks.map((block, bi) => (
          <div
            key={bi}
            className={`grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 xl:items-start ${block.grid}`}
          >
            {services.slice(bi * 4, bi * 4 + 4).map((service, k) => {
              const i = bi * 4 + k;
              return (
                <ServiceCard
                  key={service.id}
                  service={{
                    image: service.image,
                    video: service.video,
                    film: service.film,
                    orientation: service.orientation,
                  }}
                  title={service.title[locale]}
                  description={service.description[locale]}
                  index={i}
                  href={portfolioHref(service, locale)}
                  portfolio={t.services.portfolio}
                  play={t.work.gallery.play}
                  close={t.work.gallery.close}
                  className={`${service.orientation === "portrait" ? "mx-auto w-full max-w-md md:max-w-none" : "w-full md:col-span-2 xl:col-span-1"} ${block.cards[k]}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-10 lg:mt-12">
        <Button href={`/${locale}/pricing`}>{t.pricing.link}</Button>
      </div>
    </section>
  );
}
