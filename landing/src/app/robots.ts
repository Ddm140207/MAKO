import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mako.it.com";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app/"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}