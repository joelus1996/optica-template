import type { MetadataRoute } from "next";
import { getSeo, getSiteUrl } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeo();
  return [{ url: getSiteUrl(seo), lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
