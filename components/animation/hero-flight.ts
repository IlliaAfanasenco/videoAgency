import { gsap } from "@/lib/gsap";

const END_SCALE = 1.15;

/**
 * Desktop hero: pinned while one master timeline drives the media zoom, the drone along the route, the
 * line drawing and the text fade. Once the hero is behind, a fixed twin of the drone follows the cursor
 * (see DroneFollow). Returns the cleanup, or nothing when the page has no hero.
 */
export function heroFlight(root: HTMLElement): (() => void) | undefined {
  const svg = root.querySelector<SVGSVGElement>("[data-hero-svg]");
  const route = svg?.querySelector<SVGPathElement>("[data-route]");
  const drone = svg?.querySelector<SVGGElement>("[data-drone]");
  const spin = drone?.querySelector<SVGGElement>("[data-drone-spin]");
  if (!svg || !route || !drone) return;
  const image = svg.querySelector<SVGImageElement>("image");
  const follow = root.querySelector<HTMLElement>("[data-drone-follow]");
  const followSpin = follow?.querySelector<HTMLElement>(
    "[data-drone-follow-spin]",
  );
  // Cursor follow only on desktop layouts with a real mouse.
  const canFollow =
    !!image &&
    !!follow &&
    !!followSpin &&
    window.matchMedia("(pointer: fine) and (hover: hover)").matches;
  const length = route.getTotalLength();
  // Outer <g> only translates along the route; the inner <g data-drone-spin> only spins.
  const place = (progress: number) => {
    const p = route.getPointAtLength(length * progress);
    drone.setAttribute(
      "transform",
      `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`,
    );
    route.style.strokeDashoffset = String(1 - progress);
  };
  // Without JS (or if this never runs) the SVG stays fully visible; the draw-on state is applied here.
  let cleanupFollow: (() => void) | undefined;
  const initialTransform = drone.getAttribute("transform") ?? "";
  route.style.strokeDasharray = "1";
  place(0);
  const ctx = gsap.context(() => {
    gsap.fromTo(
      drone,
      { opacity: 0 },
      { opacity: 0.55, duration: 1, delay: 1.2 },
    );
    // Constant spin around the drone's own centre (inner group origin = 0,0), independent of scroll.
    if (spin)
      gsap.to(spin, {
        rotation: 360,
        svgOrigin: "0 0",
        duration: 8,
        ease: "none",
        repeat: -1,
      });
    // Same spin on the fixed twin, created at the same moment so both stay in phase.
    if (canFollow && followSpin)
      gsap.to(followSpin, {
        rotation: 360,
        duration: 8,
        ease: "none",
        repeat: -1,
      });

    // --- Hand-off between the SVG drone and the fixed cursor-follow drone ---
    type Mode = "svg" | "follow" | "returning";
    let mode: Mode = "svg";
    let size = 0;
    let pointer: { x: number; y: number } | null = null;
    let qx: ((v: number) => unknown) | undefined;
    let qy: ((v: number) => unknown) | undefined;
    let returnStart = 0;
    if (canFollow && follow) {
      qx = gsap.quickTo(follow, "x", { duration: 0.7, ease: "power3.out" });
      qy = gsap.quickTo(follow, "y", { duration: 0.7, ease: "power3.out" });
    }
    const svgCenter = () => {
      const r = image!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    // On-screen size of the SVG drone (viewBox units -> CSS px).
    const svgSize = () =>
      Number(image!.getAttribute("width")) * (svg.getScreenCTM()?.a ?? 1);
    const clamp = (v: number, max: number) => {
      const m = size * 0.55; // rotor-tip radius: keep the whole drone on screen
      return Math.min(Math.max(v, m), Math.max(m, max - m));
    };
    const aim = (x: number, y: number) => {
      qx?.(clamp(x, innerWidth) - size / 2);
      qy?.(clamp(y, innerHeight) - size / 2);
    };
    const enterFollow = () => {
      const c = svgCenter();
      size = svgSize();
      const inside =
        c.x >= 0 && c.x <= innerWidth && c.y >= 0 && c.y <= innerHeight;
      const sx = inside ? c.x : clamp(c.x, innerWidth);
      const sy = inside ? c.y : clamp(c.y, innerHeight);
      // 1) place the fixed drone exactly on top of the SVG drone ...
      gsap.set(follow!, {
        width: size,
        height: size,
        x: sx - size / 2,
        y: sy - size / 2,
      });
      // 2) ... and only then swap which one is visible (same frame, same position/size/phase).
      follow!.style.visibility = "visible";
      drone.style.visibility = "hidden";
      mode = "follow";
      if (pointer) aim(pointer.x, pointer.y); // 3) glide toward the cursor
    };
    const finishReturn = () => {
      drone.style.visibility = "";
      follow!.style.visibility = "hidden";
      mode = "svg";
      gsap.ticker.remove(returnStep);
    };
    const returnStep = () => {
      if (mode !== "returning") return gsap.ticker.remove(returnStep);
      const c = svgCenter();
      aim(c.x, c.y);
      const cx = Number(gsap.getProperty(follow!, "x")) + size / 2;
      const cy = Number(gsap.getProperty(follow!, "y")) + size / 2;
      if (
        Math.hypot(cx - c.x, cy - c.y) < 3 ||
        performance.now() - returnStart > 1500
      )
        finishReturn();
    };
    const leave = () => {
      if (!canFollow) return;
      if (mode === "svg") enterFollow();
      else if (mode === "returning") {
        gsap.ticker.remove(returnStep);
        mode = "follow";
        if (pointer) aim(pointer.x, pointer.y);
      }
    };
    const enterBack = () => {
      if (!canFollow || mode !== "follow") return;
      mode = "returning";
      returnStart = performance.now();
      gsap.ticker.add(returnStep);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (mode === "follow") aim(pointer.x, pointer.y);
    };
    const onResize = () => {
      if (mode === "svg") return;
      size = svgSize();
      gsap.set(follow!, { width: size, height: size });
      const t = mode === "follow" && pointer ? pointer : svgCenter();
      aim(t.x, t.y);
    };
    if (canFollow) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("resize", onResize);
      cleanupFollow = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        gsap.ticker.remove(returnStep);
      };
    }

    const state = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "#top",
        start: "top top",
        end: "+=120%",
        pin: true,
        pinSpacing: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onLeave: leave,
        onEnterBack: enterBack,
        // Page (re)loaded already scrolled past the hero: go straight to follow mode.
        onRefresh: (self) => {
          if (canFollow && mode === "svg" && self.scroll() > self.end)
            enterFollow();
        },
      },
    });
    tl.fromTo(
      "[data-hero-media]",
      { scale: 1 },
      { scale: END_SCALE, duration: 1 },
      0,
    )
      .to(state, { p: 1, duration: 1, onUpdate: () => place(state.p) }, 0)
      .to(
        "[data-hero-content]",
        { opacity: 0, yPercent: -8, duration: 0.3 },
        0.55,
      );
  }, root);
  return () => {
    cleanupFollow?.();
    ctx.revert();
    if (follow) {
      follow.style.visibility = "";
      gsap.set(follow, { clearProps: "all" });
    }
    drone.style.visibility = "";
    route.style.strokeDasharray = "";
    route.style.strokeDashoffset = "";
    drone.style.opacity = "";
    drone.setAttribute("transform", initialTransform);
  };
}
