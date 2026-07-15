import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    // Personal order pages shouldn't be indexed; everything else is fair game.
    rules: { userAgent: "*", allow: "/", disallow: ["/order/", "/api/"] },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
