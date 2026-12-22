# FRAME NO. 9 — Creative Agency

Website of the creative agency FRAME NO. 9: drone, film, photo and social media production.
Next.js 16 (App Router), React 19, Tailwind 4, GSAP + Lenis. German is the primary language; English,
Ukrainian and Greek cover the interface. Brand names, original project titles, and the German legal
notice are preserved. The translations have not been reviewed by native speakers.

## Setup

Node.js 22.12 or newer and **npm** (the only supported package manager; `package-lock.json` is binding).

```sh
npm ci --ignore-scripts   # no dependency needs its install script
npm run dev               # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run check` | lint, type check, unit tests and production build |
| `npm run lint` / `typecheck` / `test` / `build` | the same steps one by one |
| `npm start` | serves the production build |
| `npm run test:e2e` | browser tests (Chromium desktop and mobile); needs a build and `npx playwright install chromium` once |
| `npm run test:e2e:browsers` | the same tests in Firefox, WebKit and WebKit on an iPhone-sized screen (`npx playwright install firefox webkit`) |
| `npm run preflight` | checks the deployment settings and the build before going live, see [Deployment](#deployment) |
| `npm run verify` | `check`, then the browser and screenshot tests |
| `npm run test:visual` | screenshot comparison, see [Testing](#testing) |
| `npm run format` | Prettier |

To open the dev server on a phone in the same network:
`DEV_ORIGINS=<address you type on the phone> npm run dev -- -H 0.0.0.0`.

## Environment variables

Template: `.env.example`. Nothing is required for local work. On Vercel, the system variable `VERCEL_ENV` controls indexing and the canonical origin is `https://www.frame-no9.com`. The three site variables below apply to self-hosted deployments. See the [production SEO and Search Console guide](docs/SEO.md).

| Variable | Effect |
|---|---|
| `SITE_ENV` | `local` (default), `staging` or `production`. Read at **build** time. |
| `SITE_INDEXING` | `index` or `noindex`. Must be set for `production`; `index` is refused for `staging`. Only `production` + `index` lets search engines in: otherwise every response carries `X-Robots-Tag: noindex`, `robots.txt` disallows everything and the sitemap is empty. |
| `NEXT_PUBLIC_SITE_URL` | Public origin, used for canonical and language links. `production` needs `https://` and a real host (no localhost, IP, `example.*`, `.test`). Malformed: the build fails. Read at **build** time. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery. Any missing or malformed: the form says it is not set up (503). |
| `TRUSTED_PROXY_HOPS` | Proxies in front of the app, 0 to 10. Default 0: all visitors share one rate limit. See [Production](#production). |
| `DEV_ORIGINS` | Development only: extra hosts allowed to load the dev server. |

## Pages

| Route | Content |
|---|---|
| `/` | redirects to `/de` |
| `/[locale]` | Hero, services, certifications, selected work, about, process, why, contact |
| `/[locale]/about`, `/portfolio`, `/pricing` | standalone pages; `/portfolio?filter=a,b` preselects filters |
| `/[locale]/services/[slug]` | old addresses, redirect to the filtered portfolio |
| `/[locale]/work/[slug]` | case studies; none is published yet, so currently always 404 |
| `/[locale]/impressum` | legal notice, German in every language |
| `/[locale]/datenschutz` | privacy policy, **not approved yet**; see [docs/DATENSCHUTZ.md](docs/DATENSCHUTZ.md) |
| `POST /api/contact` | contact form endpoint |

## Architecture

```
app/            routes, metadata, sitemap, robots, the contact endpoint
components/
  layout/       PageShell (frame of every page), Header, Footer
  sections/     blocks of the home page and of the standalone pages
  animation/    page-wide animation: Motion owns it, one file per effect
  ui/ work/ pricing/
data/           content: projects, services, prices, cases, legal notice, contact details
messages/       interface texts, one file per language; German defines the shape
lib/            logic without markup
tests/          unit/ e2e/ visual/
```

- **Server by default, small client islands.** Server components pick the language and hand client
  components finished strings. Do not import `lib/i18n` or `data/projects`, `data/services-pricing` from a
  `"use client"` file: that ships four languages of text to every visitor. `lib/locales` and
  `data/portfolio-filters` exist for that purpose.
- **Animation.** `Motion` runs all page-wide effects inside one `gsap.matchMedia`, which reverts them on
  breakpoint change, on unmount and when reduced motion is switched on. The markup alone is always the
  finished state, so reduced motion and missing JavaScript show a complete page.
- **Scrolling.** One owner: `lib/scroll.ts` (Lenis or native). `lib/anchor-nav.ts` handles every `#anchor`.
- **Video.** `lib/video-manager.ts` decides what loads (at most two files at a time, nearest first) and what
  plays (on screen only, at most three). Full films load after Play is pressed. With reduced motion no film
  is requested.
- **Content changes** need no component edits: projects in `data/projects.ts`, prices in
  `data/services-pricing.ts`, texts in `messages/*.ts`. The unit tests check that referenced media exists and
  that all four languages have the same keys.

## Testing

- **Unit** (`tests/unit`, Vitest): validation, body limit, rate limit, mail, content consistency. The mail
  provider is always a mock.
- **Browser** (`tests/e2e`, Playwright; Chromium desktop and mobile, plus Firefox and WebKit with
  `test:e2e:browsers`): all pages in all languages with a clean console, accessibility (axe, including colour
  contrast), navigation, portfolio, video, contact form with and without JavaScript. WebKit on Linux is not
  Safari: a real iPhone and a Mac still have to be checked by hand.
- **Visual** (`tests/visual`): compares against reference screenshots, see below. No pixel of a still page may differ
  visibly (Playwright's default colour threshold); animated ones may differ by 150 pixels of sub-pixel noise.

No test can send mail. The test server starts with blank mail settings, which override any `.env` file. With
`BASE_URL` (an already running server, which may be a real site) every browser request to the contact
endpoint is aborted and the tests that need the real endpoint are skipped (`tests/fixtures.ts`).

A test fails on any console error, warning or failed request (except downloads the browser itself cancels: films, and
anything still loading when the page is left). One that provokes an error announces exactly
that path and status with `expectFailure`.

### Reference screenshots

The 45 references show the original site and never change. They are not in Git (74 MB) and travel as one
archive, `visual-baseline.tar.gz`. To use it:

```sh
mkdir -p .artifacts && tar -xzf visual-baseline.tar.gz -C .artifacts
(cd .artifacts/visual-baseline && sha256sum -c --quiet SHA256SUMS)
npm ci --ignore-scripts && npx playwright install chromium && npm run build && npm run test:visual
```

To build the archive (byte-identical every time, without user names or dates):

```sh
tar -C .artifacts --sort=name --owner=0 --group=0 --numeric-owner --mtime=@0 --mode='u+rw,go+r' \
  -c visual-baseline | gzip -n > .artifacts/visual-baseline.tar.gz
sha256sum .artifacts/visual-baseline.tar.gz
# 2898a2ebbb19ea7f61655e2ac62dbda95e2d46d816649dcb566a8f3224f7d052
```

Publish the archive and this checksum wherever the project is handed over, for example as a release asset.
The pictures come from Linux x86-64 with the Chromium of Playwright 1.64.0 (pinned in `package.json`) and
the site's own fonts. Another system or browser version draws text slightly differently: there, take your
own references from the original site, supplied as a separate source archive. Unpack it into an empty folder,
`npm ci --ignore-scripts`, build and serve it there, move any existing `.artifacts/visual-baseline` aside, then run
`VISUAL_RAW=1 BASE_URL=http://127.0.0.1:<port> npm run test:visual:baseline` here.

Some labels were translated after the references were taken. The test puts the old wording back before
comparing (`tests/visual/translated-labels.ts`); `VISUAL_RAW=1` shows the real difference.

Reports and failed screenshots go to `.artifacts/` (not tracked).

## Contact form

`POST /api/contact` validates the enquiry, applies the honeypot and rate limits, then submits it to Resend.
The enquiry goes to the single mailbox in `CONTACT_TO_EMAIL`. The public contact link is separate.
Resend receives `CONTACT_FROM_EMAIL` as the sender and the visitor's address as Reply-To.

The owner sets three server-only runtime variables in the hosting environment (or in `.env.local` for local
development), then restarts the application:

- `CONTACT_TO_EMAIL` is the mailbox that should receive enquiries.
- `CONTACT_FROM_EMAIL` is a sender address on a domain verified in Resend.
- `RESEND_API_KEY` is the Resend API key with permission to send from that domain.

Missing or malformed settings return `503 not_configured`. A filled honeypot returns `400 blocked`.
Neither response confirms submission. The form shows success after Resend returns a message ID.
Inbox delivery status is available in the Resend dashboard. The app does not store enquiries.
A retry with the same content reuses the submission ID and the provider's idempotency key.
Browser acceptance checks use an unconfigured local server or mocked responses. Unit tests stub Resend.

## Deployment

Any Node.js host (22.12+) behind an HTTPS reverse proxy works: `npm ci --ignore-scripts && npm run build && npm start`
(`PORT`, `HOSTNAME` as usual for Next.js). No database or other service is needed besides the mail API.

1. **Settings** (build environment *and* runtime): `SITE_ENV`, `SITE_INDEXING`, `NEXT_PUBLIC_SITE_URL`, the three
   mail variables and `TRUSTED_PROXY_HOPS`. A staging copy: `SITE_ENV=staging SITE_INDEXING=noindex`.
2. **Preflight.** After the build, in the same environment: `npm run preflight`. It fails (exit 1) on a missing or
   placeholder origin, missing mail settings in production, a production build whose robots tag or canonical
   origin differ from the settings, the API key inside the client build, and the draft legal pages in production.
   It prints variable names only, never values.
3. **Legal pages.** `/datenschutz` holds a working version; preflight refuses production until its approval is
   recorded in `policyApproval` (`data/datenschutz.ts`). The legal notice states the domain www.frame-no9.com: the owner has to confirm it.
4. **Mail.** Verify the sender domain with Resend (SPF/DKIM) and set the recipient as described in [Contact form](#contact-form). Resend keeps idempotency keys for 24 hours.
5. **Client address.** Set `TRUSTED_PROXY_HOPS` to the number of proxies between the visitor and the app; rate
   limits then use that entry of `X-Forwarded-For`, counted from the right. Requirements:
   - every one of these proxies appends the address it received the connection from (or overwrites the
     header), as a plain IP address without a port;
   - the app cannot be reached past them (firewall or private network).

   Typical values: Vercel with no other proxy in front: `1` (reasoning and check in
   [docs/PRODUCTION-AUDIT.md](docs/PRODUCTION-AUDIT.md)); one nginx/Caddy in front: `1`; a CDN in front of that proxy: `2` only if the CDN also appends
   and the origin accepts the CDN's addresses only. Not set, 0 or malformed: the header is ignored and all
   visitors share one limit, so five messages from anyone close the form for up to ten minutes. Too **high** a
   number is the dangerous mistake: it makes the app read an entry that the visitor wrote. Check by sending six
   messages with a different made-up `X-Forwarded-For` each: the sixth has to be refused (429). Use a test inbox.
6. **Edge rate limit.** The built-in limits (per client: 30 requests and 5 messages in 10 minutes; overall: 50
   messages) live in memory, per instance, and reset on restart. Add a limit at the host or WAF. Run one
   instance, or accept that limits and the duplicate-send guard are per instance.
7. **HTTPS.** Terminate TLS at the proxy, redirect HTTP to HTTPS, and set `Strict-Transport-Security` there once
   HTTPS works on every subdomain. All other security headers come from `next.config.ts`. The content policy
   allows this origin only: an external script, font, map or analytics service has to be added there first.
8. **Caching.** `/_next/static` is immutable (hashed names). Films and images in `public/` are sent with
   `max-age=3600, stale-while-revalidate=86400` and revalidate by ETag; a changed file must get a new name.
   The proxy must pass `Range` requests through (films are streamed with 206 responses).
9. **Health and monitoring.** `GET /api/health` answers `{"status":"ok"}` (no cache, no data): use it for the
   host's health check and an external uptime monitor. Watch the logs for `[contact]` lines: they name the
   failure (provider status, timeout) without visitor data.
10. **Rollback.** Keep the previous build (or image) and its environment; switching back is a redeploy of it.
    Nothing is stored server-side, so there is no data migration.

## Media

Everything lives in `public/`; nothing is re-encoded at build time.

| Path | Use |
|---|---|
| `videos/hero-loop-*`, `videos/about-car-*` | hero and showcase films, desktop and mobile encodes, posters |
| `portfolio/videos` | full films, loaded after Play |
| `portfolio/loops` | silent service previews |
| `portfolio/covers` | stills; every file also exists as `-m` (smaller) |
| `portfolio/photos` | photo projects; `-t` is the thumbnail |

Films and images that no page uses remain available for reuse.
The desktop hero film is a lighter encode of `hero-loop-desktop-hq.mp4`; the originals stay in place.

## Content that is still missing

Nothing is invented; empty places render nothing or say so.

- **Privacy policy**: the text in `data/datenschutz.ts` still needs the approval of the owner or a lawyer.
- **Case studies**: `data/cases.ts` holds one prepared entry (`published: false`).
- **Project descriptions** of the hotel and photo projects and all service lists need client confirmation
  (note in `data/projects.ts`).
