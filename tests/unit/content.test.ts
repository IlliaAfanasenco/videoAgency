import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { LegalPage } from "@/components/sections/LegalPage";
import { datenschutz, policyApproval } from "@/data/datenschutz";
import { getFeaturedProjects, getProjects } from "@/data/projects";
import { portfolioFilters } from "@/data/portfolio-filters";
import { services } from "@/data/services";
import { getPricingCategories } from "@/data/services-pricing";
import { coverSet } from "@/lib/cover";
import { getMessages } from "@/lib/i18n";
import { projectTypeIds } from "@/lib/contact-schema";
import { locales } from "@/lib/locales";
import { getContactPrefill, getPricingRows } from "@/lib/pricing-view";
import { parseOrigin, parseProxyHops, readLaunch } from "@/lib/launch.mjs";

/** Every leaf as "path" -> value. */
function leaves(value: unknown, at = ""): [string, unknown][] {
  if (value === null || typeof value !== "object") return [[at, value]];
  const entries = Object.entries(value);
  if (!entries.length) return [[at, value]];
  return entries.flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
}
const inPublic = (url: string) =>
  existsSync(path.join(process.cwd(), "public", url.split("?")[0]));

describe.each(locales)("messages: %s", (locale) => {
  const own = leaves(getMessages(locale));

  it("has exactly the German keys, including list lengths", () => {
    expect(own.map(([k]) => k).sort()).toEqual(
      leaves(getMessages("de"))
        .map(([k]) => k)
        .sort(),
    );
  });

  it("has no empty text", () => {
    const empty = own.filter(([, v]) => typeof v === "string" && !v.trim());
    expect(empty).toEqual([]);
  });

  it("names every project type and portfolio filter", () => {
    const t = getMessages(locale);
    expect(Object.keys(t.contact.form.types)).toEqual([...projectTypeIds]);
    expect(Object.keys(t.portfolio.filters)).toEqual([
      "all",
      ...portfolioFilters,
    ]);
  });
});

describe("messages: interface labels", () => {
  const shared = ["Social Media"]; // Established German usage.
  const labels = (locale: (typeof locales)[number]) => {
    const t = getMessages(locale);
    const { legal, privacy, contact, copyright, top, navLabel } = t.footer;
    const { next, prev, play, close, filters, emptyFiltered } = t.work.gallery;
    return Object.entries({
      ...t.nav,
      ...Object.fromEntries(
        Object.entries(t.portfolio.filters).map(([k, v]) => [`filter.${k}`, v]),
      ),
      preloader: t.preloader,
      scroll: t.hero.scroll,
      skip: t.skip,
      footer: [legal, privacy, contact, copyright, top, navLabel].join("|"),
      gallery: [next, prev, play, close, filters, emptyFiltered].join("|"),
    });
  };
  it.each(["de", "uk", "el"] as const)("are translated in %s", (locale) => {
    const english = Object.fromEntries(labels("en"));
    const same = labels(locale).filter(
      ([k, v]) => v === english[k] && !(locale === "de" && shared.includes(v)),
    );
    expect(same).toEqual([]);
  });
});

describe("messages: script of each language", () => {
  // Catches text pasted into the wrong file; brand names and English slogans are fine.
  it.each([
    ["uk", /[Ͱ-Ͽ]/],
    ["el", /[Ѐ-ӿ]/],
    ["de", /[Ͱ-ӿ]/],
    ["en", /[Ͱ-ӿ]/],
  ] as const)("%s contains no foreign script", (locale, foreign) => {
    const wrong = leaves(getMessages(locale)).filter(
      ([, v]) => typeof v === "string" && foreign.test(v),
    );
    expect(wrong).toEqual([]);
  });
});

describe("projects", () => {
  it.each(locales)("are complete in %s", (locale) => {
    const projects = getProjects(locale);
    expect(projects.length).toBeGreaterThan(0);
    for (const p of projects) {
      expect(p.title, p.id).toBeTruthy();
      expect(p.description, p.id).toBeTruthy();
      expect(p.services, p.id).toBeTruthy();
      expect(p.categories.length, p.id).toBeGreaterThan(0);
    }
  });

  it("have unique ids and at least one featured entry", () => {
    const ids = getProjects("de").map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getFeaturedProjects("de").length).toBeGreaterThan(0);
  });

  it("only reference media that exists", () => {
    const files = getProjects("de").flatMap(({ media }) =>
      media.kind === "video"
        ? [media.src, media.poster, media.poster.replace(".webp", "-m.webp")]
        : media.photos.flatMap((p) => [p.src, p.thumb]),
    );
    expect(files.filter((f) => !inPublic(f))).toEqual([]);
  });

  it("cover every filter that a service card links to", () => {
    const used = new Set(getProjects("de").flatMap((p) => p.categories));
    for (const s of services)
      expect(
        s.filters.some((f) => used.has(f)),
        s.id,
      ).toBe(true);
  });
});

describe("services", () => {
  it("fill both four-card blocks of the grid", () => {
    expect(services).toHaveLength(8);
  });

  it("only reference media that exists", () => {
    const files = services.flatMap((s) => [
      s.image,
      s.image.replace(".webp", "-m.webp"),
      s.video,
      s.film,
    ]);
    expect(files.filter((f) => !inPublic(f))).toEqual([]);
  });
});

describe("pricing", () => {
  const p = getMessages("de").pricing;
  const nbsp = (s: string) => s.replace(/\u00a0/g, " ");

  it("shows the lowest price of each service", () => {
    const [social] = getPricingRows("de", p);
    expect(nbsp(social.startPrice)).toBe("Ab 490 € / Monat");
    expect(social.packages.map((x) => nbsp(x.price))).toEqual([
      "Ab 490 € / Monat",
      "Ab 990 € / Monat",
      "Ab 1.790 € / Monat",
    ]);
  });

  it("has unique package ids, each one a contact form preset", () => {
    const ids = getPricingCategories().flatMap((c) => c.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    const prefill = getContactPrefill("de", p.requestPrefix);
    expect(Object.keys(prefill).sort()).toEqual([...ids].sort());
    expect(prefill["drone-footage"]).toEqual({
      projectType: "drone-aerial",
      message: "Anfrage zur Leistung: Drohnenaufnahmen\n",
    });
  });
});

describe("coverSet", () => {
  it("offers both sizes of a cover", () => {
    expect(coverSet("/portfolio/covers/a.webp", "portrait").srcSet).toBe(
      "/portfolio/covers/a-m.webp 720w, /portfolio/covers/a.webp 1080w",
    );
  });
  it("leaves other images alone", () => {
    expect(coverSet("/portfolio/photos/a.jpg", "landscape")).toEqual({});
  });
});

describe("site origin", () => {
  it("accepts an origin, with or without the last slash", () => {
    expect(parseOrigin("https://example.com/")).toBe("https://example.com");
    expect(parseOrigin(" https://example.com ")).toBe("https://example.com");
  });
  it.each([undefined, "", "  "])("treats %j as not set", (value) => {
    expect(parseOrigin(value)).toBeUndefined();
  });
  it("keeps a port and normalises the spelling", () => {
    expect(parseOrigin("https://example.com:8443")).toBe(
      "https://example.com:8443",
    );
    expect(parseOrigin("HTTPS://Example.COM:443/")).toBe("https://example.com");
  });
  it.each([
    "example.com",
    "ftp://example.com",
    "https://example.com/de",
    "https://example.com/de/..",
    "https://example.com//",
    "https://user@example.com",
    "https://user:secret@example.com",
    "https://@example.com",
    "https://example.com?x=1",
    "https://example.com/?x=1",
    "https://example.com?",
    "https://example.com#top",
    "https://example.com/#",
    "https:\\\\example.com",
    "https://exam ple.com",
    "https://",
  ])("refuses %s", (value) => {
    expect(() => parseOrigin(value)).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
  it("does not repeat a mistakenly pasted password in the error", () => {
    expect(() => parseOrigin("https://user:secret@example.com")).not.toThrow(
      /secret/,
    );
  });
});

describe("robots and sitemap", () => {
  // Never deployed: any public-looking domain will do (placeholders such as example.com are refused).
  const origin = "https://www.frame-agency-test.com";
  const load = async (env: Record<string, string>) => {
    vi.resetModules();
    for (const name of [
      "VERCEL",
      "VERCEL_ENV",
      "SITE_ENV",
      "NEXT_PUBLIC_SITE_URL",
      "SITE_INDEXING",
    ])
      vi.stubEnv(name, env[name] ?? "");
    return {
      robots: (await import("@/app/robots")).default(),
      sitemap: (await import("@/app/sitemap")).default(),
      metadata: (await import("@/lib/seo")).pageMetadata({
        locale: "uk",
        path: "/about",
      }),
      legal: (await import("@/lib/seo")).pageMetadata({
        locale: "de",
        path: "/impressum",
      }),
    };
  };
  const closed = (r: Awaited<ReturnType<typeof load>>) => {
    expect(r.robots.rules).toEqual({ userAgent: "*", disallow: "/" });
    expect(r.robots.sitemap).toBeUndefined();
    expect(r.sitemap).toEqual([]);
    expect(r.metadata.robots).toEqual({ index: false, follow: false });
  };

  it("opens Vercel Production using only the platform environment", async () => {
    const r = await load({ VERCEL_ENV: "production" });
    expect(r.metadata.robots).toEqual({ index: true, follow: true });
    expect(r.robots.sitemap).toBe("https://www.frame-no9.com/sitemap.xml");
  });

  it.each(["preview", "development", "custom"])(
    "closes Vercel %s even with production flags",
    async (stage) => {
      const r = await load({
        VERCEL_ENV: stage,
        SITE_ENV: "production",
        SITE_INDEXING: "index",
        NEXT_PUBLIC_SITE_URL: "https://branch.vercel.app",
      });
      closed(r);
      expect(String(r.metadata.metadataBase)).toBe(
        "https://www.frame-no9.com/",
      );
    },
  );

  it("keep a local build out of search engines", async () => {
    const r = await load({});
    closed(r);
    expect(r.metadata.alternates).toBeUndefined();
  });

  it("keep a local build with an origin out of search engines", async () => {
    closed(await load({ NEXT_PUBLIC_SITE_URL: origin }));
  });

  it("keep staging out of search engines even with a real domain", async () => {
    const r = await load({ SITE_ENV: "staging", NEXT_PUBLIC_SITE_URL: origin });
    closed(r);
    expect(r.metadata.alternates?.canonical).toBe("/uk/about");
  });

  it("keep production out while indexing is set to noindex", async () => {
    closed(
      await load({
        SITE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: origin,
        SITE_INDEXING: "noindex",
      }),
    );
  });

  it("publish every public page in every language once production may be indexed", async () => {
    const { robots, sitemap, metadata, legal } = await load({
      SITE_ENV: "production",
      NEXT_PUBLIC_SITE_URL: `${origin}/`,
      SITE_INDEXING: "index",
    });
    expect(robots.sitemap).toBe(`${origin}/sitemap.xml`);
    expect(robots.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    });
    const urls = sitemap.map((s) => s.url);
    expect(urls).toContain(`${origin}/el/pricing`);
    expect(urls.filter((u) => /api|work/.test(u))).toEqual([]);
    expect(sitemap).toHaveLength(6 * locales.length);
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(legal.robots).toEqual({ index: true, follow: true });
    expect(metadata.alternates?.canonical).toBe("/uk/about");
    expect(metadata.alternates?.languages).toEqual({
      de: "/de/about",
      en: "/en/about",
      uk: "/uk/about",
      el: "/el/about",
      "x-default": "/de/about",
    });
    expect(String(metadata.metadataBase)).toBe(`${origin}/`);
  });

  it("refuse to build production without a decision", async () => {
    await expect(
      load({ SITE_ENV: "production", NEXT_PUBLIC_SITE_URL: origin }),
    ).rejects.toThrow(/SITE_INDEXING/);
  });
});

describe("launch configuration", () => {
  const errors = (env: Record<string, string>) => readLaunch(env).errors;
  const prod = {
    SITE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://www.frame-agency-test.com",
    SITE_INDEXING: "index",
  };

  it("needs nothing for local work and tests", () => {
    expect(readLaunch({})).toEqual({
      launch: { stage: "local", origin: undefined, indexable: false },
      errors: [],
    });
  });

  it("accepts a complete production configuration", () => {
    expect(readLaunch(prod)).toEqual({
      launch: {
        stage: "production",
        origin: "https://www.frame-agency-test.com",
        indexable: true,
      },
      errors: [],
    });
  });

  it.each([
    ["an unknown stage", { SITE_ENV: "prod" }, /SITE_ENV/],
    ["no origin", { NEXT_PUBLIC_SITE_URL: "" }, /needs NEXT_PUBLIC_SITE_URL/],
    [
      "plain http",
      { NEXT_PUBLIC_SITE_URL: "http://www.frame-agency-test.com" },
      /https/,
    ],
    [
      "localhost",
      { NEXT_PUBLIC_SITE_URL: "https://localhost:3000" },
      /placeholder/,
    ],
    [
      "an IP address",
      { NEXT_PUBLIC_SITE_URL: "https://203.0.113.9" },
      /placeholder/,
    ],
    [
      "example.com",
      { NEXT_PUBLIC_SITE_URL: "https://example.com" },
      /placeholder/,
    ],
    [
      "a .test domain",
      { NEXT_PUBLIC_SITE_URL: "https://site.test" },
      /placeholder/,
    ],
    [
      "a path",
      { NEXT_PUBLIC_SITE_URL: "https://www.frame-agency-test.com/de" },
      /origin/,
    ],
    ["no indexing decision", { SITE_INDEXING: "" }, /SITE_INDEXING/],
    ["a vague indexing decision", { SITE_INDEXING: "yes" }, /SITE_INDEXING/],
  ])("refuses production with %s", (_, change, message) => {
    const found = errors({ ...prod, ...change });
    expect(found.join("\n")).toMatch(message);
    expect(readLaunch({ ...prod, ...change }).launch.indexable).toBe(false);
  });

  it("refuses indexing on staging", () => {
    expect(errors({ ...prod, SITE_ENV: "staging" })).toEqual([
      "SITE_INDEXING=index is not allowed with SITE_ENV=staging",
    ]);
  });

  it("accepts staging with any origin", () => {
    expect(
      errors({
        SITE_ENV: "staging",
        NEXT_PUBLIC_SITE_URL: "http://10.0.0.5:3000",
      }),
    ).toEqual([]);
  });

  it.each([
    ["", 0],
    ["0", 0],
    [" 2 ", 2],
    ["10", 10],
    ["11", null],
    ["-1", null],
    ["one", null],
  ])("reads TRUSTED_PROXY_HOPS %j as %j", (value, expected) => {
    expect(parseProxyHops(value)).toBe(expected);
  });
});

describe("privacy policy", () => {
  it.each(locales)("%s matches the German structure", (locale) => {
    const shape = (l: typeof locale) =>
      datenschutz[l].map((s) => [
        s.heading.split(".")[0],
        ...s.paragraphs.map((p) => p.split("\n").length),
      ]);
    expect(shape(locale)).toEqual(shape("de"));
    const links = (l: typeof locale) =>
      JSON.stringify(datenschutz[l]).match(/https?:[^"\\]+/g);
    expect(links(locale)).toEqual(links("de"));
  });

  it.each(locales)("%s holds no internal notes", (locale) => {
    expect(JSON.stringify(datenschutz[locale].flatMap((s) => s.paragraphs)))
      // Square brackets marked the open points of the draft.
      .not.toMatch(/[^[]\[|\][^\]]|TODO|ENTWURF|DRAFT|ЧОРНОВИК|ΠΡΟΧΕΙΡΟ/);
  });

  it("blocks preflight until it is approved", () => {
    const html = renderToStaticMarkup(
      LegalPage({
        t: getMessages("de"),
        locale: "de",
        title: "",
        sections: datenschutz.de,
      }),
    );
    expect(html.includes("data-legal-draft")).toBe(policyApproval === null);
  });
});
