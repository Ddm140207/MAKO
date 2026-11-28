import type { MetadataRoute } from "next";
import { lifecycle, security } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mako.it.com";
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/llms.txt`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  ];
  for (const l of lifecycle) {
    pages.push({ url: `${siteUrl}/platform/${l.slug}`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 });
  }
  for (const s of security) {
    pages.push({ url: `${siteUrl}/security/${s.slug}`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 });
  }
  return pages;
}
