import type { MetadataRoute } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { sitemapQuery } from "@/sanity/lib/queries";
import { siteUrl } from "@/sanity/env";
import { allNav } from "@/lib/nav";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await sanityFetch(sitemapQuery);
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    ...allNav.map((l) => ({ url: `${siteUrl}${l.href}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(data?.research || []).map((r) => ({ url: `${siteUrl}/research/${r.slug}`, lastModified: r._updatedAt, priority: 0.6 })),
    ...(data?.projects || []).map((p) => ({ url: `${siteUrl}/projects/${p.slug}`, lastModified: p._updatedAt, priority: 0.6 })),
  ];
}
