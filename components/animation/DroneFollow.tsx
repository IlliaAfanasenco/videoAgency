/**
 * Viewport-fixed twin of the hero drone (desktop and mouse only). Hidden until hero-flight hands over at
 * the end of the hero; never intercepts pointer events.
 */
export function DroneFollow() {
  return (
    <div
      data-drone-follow
      aria-hidden="true"
      className="pointer-events-none invisible fixed hidden size-16 lg:block top-0 left-0 -z-10 opacity-55"
    >
      <div data-drone-follow-spin className="size-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/dji-matrice-384.webp"
          alt=""
          draggable={false}
          className="size-full select-none"
        />
      </div>
    </div>
  );
}
