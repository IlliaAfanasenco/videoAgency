import type { NextConfig } from "next";
import { launchOrThrow } from "./lib/launch.mjs";

const isDev = process.env.NODE_ENV === "development";
// SITE_ENV, NEXT_PUBLIC_SITE_URL, SITE_INDEXING: a mistake stops the build here (see lib/launch.mjs).
const launch = launchOrThrow(process.env);

// Everything is served from this origin. Next.js and the preloader use inline scripts on prerendered
// pages, where a nonce is impossible, hence 'unsafe-inline'.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Phones on the local network: `DEV_ORIGINS=192.0.2.10 npm run dev -- -H 0.0.0.0` (development only).
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").map((s) => s.trim()),
  images: { qualities: [75, 90] },
  async redirects() {
    return [{ source: "/", destination: "/de", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          // Local and staging builds, and production until indexing is decided: no search engine may
          // index anything, including films, images and API answers (robots.txt alone does not stop that).
          ...(launch.indexable
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      {
        // Media in public/ keep their names when replaced, so they cannot be cached as immutable. One hour
        // fresh, then revalidated (ETag/Last-Modified, a 304 without the body): a replaced file shows
        // within an hour. A CDN may cache longer only if it is purged on every deployment.
        source: "/:dir(videos|portfolio|brand)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
