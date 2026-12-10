import "server-only";
import { cache } from "react";
import { DEFAULT_SEO, DEFAULT_SETTINGS } from "@/lib/defaults";
import { readJson } from "@/lib/store";
import { todayISO } from "@/lib/utils";
import type { GalleryImage, HeroSlide, Product, Promotion, SeoSettings, Service, SiteContent, SiteSettings, TeamMember, Testimonial } from "@/types";

/** Combina los valores guardados con los valores por defecto. */
function withDefaults<T extends object>(defaults: T, data: Partial<T> | null | undefined): T {
  if (!data || typeof data !== "object") return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    if (key in data) result[key] = data[key] as T[keyof T];
  }
  return result;
}

const byOrder = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const settings = withDefaults(DEFAULT_SETTINGS, await readJson<Partial<SiteSettings>>("settings", {}));
  return { ...settings, business_name: settings.business_name || DEFAULT_SETTINGS.business_name };
});

export const getSeo = cache(async (): Promise<SeoSettings> => withDefaults(DEFAULT_SEO, await readJson<Partial<SeoSettings>>("seo", {})));

const readCollection = cache(async (name: string): Promise<unknown[]> => {
  const data = await readJson<unknown>(name, []);
  return Array.isArray(data) ? data : [];
});

export function getCollection<T>(name: string) {
  return readCollection(name) as Promise<T[]>;
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const today = todayISO();
  const [settings, slides, services, products, promotions, gallery, team, testimonials] = await Promise.all([
    getSettings(),
    getCollection<HeroSlide>("slides"),
    getCollection<Service>("services"),
    getCollection<Product>("products"),
    getCollection<Promotion>("promotions"),
    getCollection<GalleryImage>("gallery"),
    getCollection<TeamMember>("team"),
    getCollection<Testimonial>("testimonials"),
  ]);

  return {
    settings,
    slides: slides.filter((s) => s.active).sort(byOrder),
    services: services.filter((s) => s.active).sort(byOrder),
    products: products.filter((p) => p.active).sort(byOrder),
    // Se envían las promociones no vencidas; el navegador filtra con la fecha real del visitante.
    promotions: promotions.filter((p) => p.active && (!p.end_date || p.end_date >= today)).sort(byOrder),
    gallery: [...gallery].sort(byOrder),
    team: team.filter((t) => t.active).sort(byOrder),
    testimonials: testimonials.filter((t) => t.active).sort(byOrder),
  };
});

export function getSiteUrl(seo?: SeoSettings) {
  const url = (seo?.site_url || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").trim();
  // Acepta "www.dominio.com" sin protocolo; new URL() fallaría y rompería el build.
  const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  return withProtocol.replace(/\/$/, "");
}
