import type { Messages } from "@/messages/de";
import type { ProjectView } from "@/data/projects";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { PhotoProject } from "@/components/ui/PhotoProject";

export type CardLabels = Pick<
  Messages["work"]["gallery"],
  "services" | "photo" | "next" | "prev" | "play" | "close"
>;

/** One portfolio project: media (video with Play, or photo gallery) plus title, place, text and services. */
export function ProjectCard({
  project,
  labels: g,
  rail = false,
  heading: Title = "h3",
}: {
  project: ProjectView;
  labels: CardLabels;
  /** Inside the mobile Our Work rail: fixed-height slide (media stage + fixed text block). No effect from md up. */
  rail?: boolean;
  /** Level of the title: one below the heading of the surrounding section. */
  heading?: "h2" | "h3";
}) {
  const { title, media } = project;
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
        {media.kind === "video" ? (
          <InlineVideo
            src={media.src}
            poster={media.poster}
            title={title}
            orientation={media.orientation}
            playLabel={g.play}
            closeLabel={g.close}
            fit={rail}
          />
        ) : (
          <PhotoProject
            photos={media.photos}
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
            {project.location}
          </p>
        )}
        <Title
          className={`mt-2 text-[clamp(1.4rem,2vw,1.9rem)] font-light leading-[1.1] tracking-[-.03em] ${rail ? "max-md:line-clamp-2 max-md:text-[clamp(1.25rem,5.4vw,1.6rem)]" : ""}`}
        >
          {title}
        </Title>
        <p
          className={`mt-2 text-sm leading-6 text-white/65 ${rail ? "max-md:line-clamp-2" : ""}`}
        >
          {project.description}
        </p>
        <dl
          className={`mt-4 border-t border-white/12 pt-4 ${rail ? "max-md:mt-auto max-md:pt-3 max-md:[@media(max-height:700px)]:hidden" : ""}`}
        >
          <dt className="text-[10px] uppercase tracking-[.2em] text-white/50">
            {g.services}
          </dt>
          <dd
            className={`mt-2 text-[13px] leading-6 text-white/80 ${rail ? "max-md:mt-1 max-md:truncate" : ""}`}
          >
            {project.services}
          </dd>
        </dl>
      </div>
    </article>
  );
}
