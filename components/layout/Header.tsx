"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { locales, type Locale } from "@/lib/locales";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { localeDestination } from "@/lib/locale-scroll";
import { gsap } from "@/lib/gsap";
export function Header({
  labels,
  locale,
  path = "",
}: {
  labels: {
    nav: Record<"home" | "projects" | "services" | "about" | "contact", string>;
    pricing: string;
    menu: string;
    close: string;
    language: string;
    request: string;
  };
  locale: Locale;
  /** Sub-path of the current page (e.g. "/portfolio"); empty on the home page. */
  path?: string;
}) {
  // Anchors resolve on the home page; from sub-pages they link back to it.
  const base = path ? `/${locale}` : "";
  const navItems = [
    { label: labels.nav.home, href: `${base}#top` },
    { label: labels.nav.projects, href: `${base}#projects` },
    { label: labels.nav.services, href: `${base}#services` },
    { label: labels.pricing, href: `/${locale}/pricing` },
    { label: labels.nav.about, href: `/${locale}/about` },
    { label: labels.nav.contact, href: `${base}#contact` },
  ];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => {
      // Mobile: stay transparent for as long as the hero (pinned or not) still covers the
      // area under the header; switch only once it has actually scrolled out of the way.
      const hero = document.getElementById("top");
      if (hero && window.matchMedia("(max-width: 1023px)").matches) {
        const headerHeight =
          document.querySelector("header")?.getBoundingClientRect().height ??
          80;
        setScrolled(hero.getBoundingClientRect().bottom <= headerHeight);
      } else {
        setScrolled(window.scrollY > 30);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const opener = toggle.current;
    const dialog = panel.current;
    dialog?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-menu-link]", {
          y: 35,
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
        });
      }, dialog!);
      return () => ctx.revert();
    });
    return () => {
      mm.revert();
      dialog?.close();
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [open]);
  const keepState = (event: { currentTarget: HTMLAnchorElement }) => {
    const link = event.currentTarget;
    const destination = localeDestination(link.href);
    link.href = destination.url.href;
    return destination;
  };
  const changeLanguage = (event: MouseEvent<HTMLAnchorElement>) => {
    const destination = keepState(event);
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (destination.url.pathname === location.pathname) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    destination.remember();
  };
  const languages = (mobile: boolean) => (
    <div
      role="group"
      aria-label={labels.language}
      className={
        mobile
          ? "grid grid-cols-4 gap-2 text-xs"
          : "flex items-center gap-1 text-[10px]"
      }
    >
      {locales.map((l) => (
        <a
          key={l}
          href={`/${l}${path}`}
          onPointerEnter={keepState}
          onFocus={keepState}
          onClick={changeLanguage}
          lang={l}
          hrefLang={l}
          aria-current={locale === l ? "page" : undefined}
          className={`${
            mobile
              ? "flex min-h-11 items-center justify-center border"
              : "flex min-h-8 min-w-7 items-center justify-center px-1"
          } tracking-[0.12em] transition ${
            locale === l
              ? mobile
                ? "border-white text-white"
                : "text-white"
              : mobile
                ? "border-white/15 text-white/50 hover:text-white"
                : "text-white/50 hover:text-white"
          }`}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition duration-500 ${scrolled ? "border-b border-white/10 bg-[#050505]/85 backdrop-blur-xl" : "bg-transparent"}`}
    >
      <div className="container-x flex h-20 items-center justify-between">
        <a href={`${base}#top`} aria-label={`FRAME NO. 9 – ${labels.nav.home}`}>
          <Logo />
        </a>
        <nav
          aria-label={labels.menu}
          className="hidden items-center gap-7 xl:flex"
        >
          {navItems.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="text-[11px] text-white/60 transition hover:text-white"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-7 xl:flex">
          {languages(false)}
          <Button
            href={`${base}#contact`}
            className="min-h-9 px-4 py-2 text-[10px]"
          >
            {labels.request}
          </Button>
        </div>
        <button
          ref={toggle}
          onClick={() => setOpen(true)}
          aria-label={labels.menu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex size-11 flex-col items-center justify-center gap-1.5 xl:hidden"
        >
          <span className="h-px w-6 bg-white" />
          <span className="h-px w-6 bg-white" />
        </button>
      </div>
      <dialog
        aria-label={labels.menu}
        id="mobile-menu"
        ref={panel}
        onCancel={() => setOpen(false)}
        className="fixed inset-0 m-0 h-[100svh] max-h-none w-screen max-w-none bg-[#080909] px-7 py-6 text-white backdrop:bg-black"
        data-lenis-prevent
      >
        <div className="flex items-center justify-between">
          <Logo />
          <button
            aria-label={labels.close}
            onClick={() => setOpen(false)}
            className="size-11 text-3xl"
          >
            ×
          </button>
        </div>
        <nav
          aria-label={labels.menu}
          className="mt-[12svh] flex flex-col gap-6"
        >
          {navItems.map(({ label, href }, i) => (
            <a
              data-menu-link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-5 text-[clamp(2rem,7vw,4rem)] font-light tracking-tight"
            >
              <span className="text-xs text-white/35">0{i + 1}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-12 border-t border-white/15 pt-7">
          {languages(true)}
        </div>
      </dialog>
    </header>
  );
}
