import type { Locale } from "@/lib/i18n";
import type { Messages } from "@/messages/de";
import type { Project } from "@/data/projects";
import { getService } from "@/data/services";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { PhotoProject } from "@/components/ui/PhotoProject";

/** One portfolio project: media (video with Play, or photo gallery) plus title, place, text and services. */
export function ProjectCard({
  project,
  locale,
  t,
  rail = false,
}: {
  project: Project;
  locale: Locale;
  t: Messages;
  /** Inside the mobile Our Work rail: fixed-height slide (media stage + fixed text block). No effect from md up. */
  rail?: boolean;
}) {
  const g = t.work.gallery;
  const title = project.title[locale];
  return (
    <article
      className={`min-w-0 ${rail ? "max-md:flex max-md:h-full max-md:flex-col" : ""}`}
    >
      <div
        className={
          rail
            ? "relative flex items-center justify-center overflow-hidden max-md:min-h-0 max-md:flex-1 md:block md:overflow-visible"
            : "contents"
        }
      >
      {project.kind === "video" && project.video ? (
        <InlineVideo
          src={project.video}
          poster={project.cover}
          title={title}
          orientation={project.orientation}
          playLabel={g.play}
          closeLabel={g.close}
          fit={rail}
        />
      ) : (
        <PhotoProject
          photos={project.photos ?? []}
          title={title}
          labels={{ prev: g.prev, next: g.next, photo: g.photo }}
        />
      )}
      </div>
      <div
        className={`pt-4 ${rail ? "max-md:flex max-md:h-[11.5rem] max-md:shrink-0 max-md:flex-col max-md:overflow-hidden max-md:pt-3 max-md:[@media(max-height:700px)]:h-[7.5rem]" : ""}`}
      >
        {project.location && (
          <p className="text-[10px] uppercase tracking-[.2em] text-gold">
            {project.location[locale]}
          </p>
        )}
        <h3
          className={`mt-2 text-[clamp(1.4rem,2vw,1.9rem)] font-light leading-[1.1] tracking-[-.03em] ${rail ? "max-md:line-clamp-2 max-md:text-[clamp(1.25rem,5.4vw,1.6rem)]" : ""}`}
        >
          {title}
        </h3>
        <p
          className={`mt-2 text-sm leading-6 text-white/65 ${rail ? "max-md:line-clamp-2" : ""}`}
        >
          {project.description[locale]}
        </p>
        <dl
          className={`mt-4 border-t border-white/12 pt-4 ${rail ? "max-md:mt-auto max-md:pt-3 max-md:[@media(max-height:700px)]:hidden" : ""}`}
        >
          <dt className="text-[10px] uppercase tracking-[.2em] text-white/45">
            {g.services}
          </dt>
          <dd
            className={`mt-2 text-[13px] leading-6 text-white/80 ${rail ? "max-md:mt-1 max-md:truncate" : ""}`}
          >
            {project.services.map((id) => getService(id).title[locale]).join(" · ")}
          </dd>
        </dl>
      </div>
    </article>
  );
}
