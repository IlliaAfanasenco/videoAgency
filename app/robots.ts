import type { MetadataRoute } from "next";
import { launch } from "@/lib/seo";

/** Everything stays out of search engines unless production indexing was decided (lib/launch.mjs). */
export default function robots(): MetadataRoute.Robots {
  if (!launch.indexable || !launch.origin)
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${launch.origin}/sitemap.xml`,
  };
}
