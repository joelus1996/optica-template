import type { MetadataRoute } from "next";
import { getSeo, getSiteUrl } from "@/lib/data";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeo();
  const base = getSiteUrl(seo);
  const disallow = Array.from(new Set(["/admin", ...(seo.robots_disallow ?? "").split(/[\n,]/).map((p) => p.trim()).filter(Boolean)]));

  return {
    rules: seo.allow_indexing
      ? { userAgent: "*", allow: "/", disallow }
      : { userAgent: "*", disallow: "/" },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
