const storageKey = "locale-scroll";
const sectionSelector =
  "main > section, main > .pin-spacer > section, main li[id], footer";
const sections = () =>
  Array.from(document.querySelectorAll<HTMLElement>(sectionSelector));
const headerBottom = () =>
  document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
const bounds = (section: HTMLElement) =>
  (section.parentElement?.classList.contains("pin-spacer")
    ? section.parentElement
    : section
  ).getBoundingClientRect();

export function localeDestination(href: string) {
  const url = new URL(href);
  url.search = location.search;
  const all = sections();
  // Pick the content just below the fixed header, including the full scroll range of pinned sections.
  const line = headerBottom() + Math.min(100, window.innerHeight * 0.15);
  const index = all.findLastIndex((section) => {
    const box = bounds(section);
    return box.height > 0 && box.top <= line && box.bottom > line;
  });
  const section = all[index] ?? document.querySelector<HTMLElement>("main");
  const box = section && bounds(section);
  url.hash = scrollY > 0 && index >= 0 ? (section?.id ?? "") : "";

  function remember() {
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          url: url.href,
          id: section?.id,
          index,
          progress:
            box && scrollY > 0 ? (line - box.top) / Math.max(box.height, 1) : 0,
          top: scrollY === 0,
        }),
      );
      sessionStorage.setItem("f9-pre", "1");
    } catch {}
  }

  return { url, remember };
}

export function takeLocaleScroll() {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return;
    sessionStorage.removeItem(storageKey);
    const saved = JSON.parse(raw);
    if (saved.url !== location.href || !Number.isFinite(saved.progress)) return;
    if (saved.top) return () => 0;
    const section =
      (saved.id && document.getElementById(saved.id)) ||
      (saved.index < 0
        ? document.querySelector("main")
        : sections()[saved.index]);
    if (!(section instanceof HTMLElement)) return;
    return () => {
      const box = bounds(section);
      const line = headerBottom() + Math.min(100, window.innerHeight * 0.15);
      return Math.max(
        0,
        scrollY + box.top + saved.progress * box.height - line,
      );
    };
  } catch {}
}
