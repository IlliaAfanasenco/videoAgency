import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/locales";
import { getFeaturedProjects } from "@/data/projects";
import { Heading, SectionLabel } from "@/components/ui/SectionLabel";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { CaseSlider } from "@/components/work/CaseSlider";
import { Button } from "@/components/ui/Button";

export function SelectedWorkSection({
  t,
  locale,
}: {
  t: Messages;
  locale: Locale;
}) {
  const projects = getFeaturedProjects(locale);
  return (
    <section
      id="projects"
      className="bg-[linear-gradient(180deg,transparent_0%,rgba(255,255,255,.022)_18%,rgba(255,255,255,.022)_82%,transparent_100%)] py-(--section-y)"
    >
      <div className="container-x">
        <div data-reveal className="mb-6 sm:mb-8 lg:mb-(--section-head-gap)">
          <SectionLabel index={2}>{t.work.label}</SectionLabel>
          <Heading>{t.work.title}</Heading>
          <p className="mt-4 hidden max-w-xl text-sm leading-7 text-white/60 sm:block sm:text-base sm:leading-8">
            {t.work.cases.intro}
          </p>
        </div>
        {projects.length > 0 ? (
          <CaseSlider
            label={t.work.label}
            prevLabel={t.work.gallery.prev}
            nextLabel={t.work.gallery.next}
            className="md:grid md:grid-cols-2 md:items-start md:gap-x-8 md:gap-y-0 md:[grid-auto-rows:1px] lg:grid-cols-3"
          >
            {projects.map((p) => (
              <li
                key={p.id}
                data-reveal
                className="shrink-0 transition duration-500 ease-out max-md:h-full max-md:w-full max-md:snap-center max-md:snap-always max-md:data-[dim]:opacity-50 max-md:motion-safe:data-[dim]:scale-[.96] md:w-auto"
              >
                <ProjectCard project={p} labels={t.work.gallery} rail />
              </li>
            ))}
          </CaseSlider>
        ) : (
          <p className="border border-white/10 px-6 py-12 text-sm text-white/55 lg:py-16">
            {t.work.empty}
          </p>
        )}
        <div className="mt-10 lg:mt-12">
          <Button href={`/${locale}/portfolio`}>{t.work.action}</Button>
        </div>
      </div>
    </section>
  );
}
