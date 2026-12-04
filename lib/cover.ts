/**
 * Responsive attributes for the project / service cover stills in /public/portfolio/covers.
 * Every cover exists twice: full size (1920x1080 or 1080x1920) and `-m` (1280x720 or 720x1280).
 * The browser picks one from `srcSet` according to the slot width and the screen density.
 */
export function coverSet(src: string, orientation: "landscape" | "portrait") {
  if (!/\/covers\/.+\.webp$/.test(src)) return {};
  const [small, large] =
    orientation === "portrait" ? [720, 1080] : [1280, 1920];
  return {
    srcSet: `${src.replace(/\.webp$/, "-m.webp")} ${small}w, ${src} ${large}w`,
  };
}
