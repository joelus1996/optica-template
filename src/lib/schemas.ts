import { z } from "zod";

/** Texto opcional: "" se guarda como null. */
const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

const reqText = (max: number) => z.string().trim().min(1, "Campo obligatorio").max(max);

/** Solo se permiten imágenes locales en /uploads o URLs https. */
const IMAGE_RE = /^(\/uploads\/[a-zA-Z0-9/_.-]+\.(webp|jpe?g|png|gif|avif)|https:\/\/[^\s"'<>]+)$/;
const optImage = z
  .string()
  .trim()
  .max(500)
  .nullish()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || (IMAGE_RE.test(v) && !v.includes("..")), "Imagen no válida");
const reqImage = z
  .string()
  .trim()
  .max(500)
  .refine((v) => IMAGE_RE.test(v) && !v.includes(".."), "Imagen obligatoria");

const optUrl = z
  .string()
  .trim()
  .max(1000)
  .nullish()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^https:\/\/[^\s"'<>]+$/.test(v), "Debe ser una URL https:// válida");

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha no válida");
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const order = z.number().int().min(0).max(100000);

export const settingsSchema = z.object({
  business_name: reqText(80),
  slogan: optText(160),
  logo_url: optImage,
  logo_dark_url: optImage,
  phone: optText(40),
  whatsapp_number: z
    .string()
    .trim()
    .nullish()
    .transform((v) => (v ? v.replace(/\D/g, "") : null))
    .refine((v) => v === null || (v.length >= 8 && v.length <= 15), "Número de WhatsApp no válido (incluye el código de país, ej. 51999999999)"),
  whatsapp_message: optText(300),
  email: optText(120).refine((v) => v === null || z.string().email().safeParse(v).success, "Correo no válido"),
  address: optText(200),
  schedule: optText(120),
  map_embed_url: optUrl.refine(
    (v) => v === null || /^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(v),
    "Debe ser un enlace de Google Maps (https://www.google.com/maps...)"
  ),
  map_link: optUrl,
  hero_badge: optText(60),
  hero_title: optText(120),
  hero_subtitle: optText(300),
  about_title: optText(120),
  about_history: optText(3000),
  about_mission: optText(1000),
  about_vision: optText(1000),
  about_image_url: optImage,
  years_experience: z.number().int().min(0).max(200).nullable(),
  happy_clients: z.number().int().min(0).max(10_000_000).nullable(),
  facebook_url: optUrl,
  instagram_url: optUrl,
  tiktok_url: optUrl,
  footer_text: optText(300),
  google_rating: z.number().min(1).max(5).nullable().default(null),
  google_reviews_count: z.number().int().min(0).max(1_000_000).nullable().default(null),
  google_reviews_url: optUrl,
  google_write_review_url: optUrl,
});

export const seoSchema = z.object({
  meta_title: optText(70),
  meta_description: optText(170),
  keywords: optText(400),
  og_title: optText(90),
  og_description: optText(200),
  og_image_url: optImage,
  site_url: optUrl,
  allow_indexing: z.boolean(),
  robots_disallow: optText(500),
  google_site_verification: optText(100),
});

const slide = z.object({ id, title: optText(120), subtitle: optText(200), image_url: reqImage, sort_order: order, active: z.boolean() });

const service = z.object({
  id,
  title: reqText(80),
  description: optText(400),
  icon: optText(40),
  image_url: optImage,
  sort_order: order,
  active: z.boolean(),
});

const product = z.object({
  id,
  name: reqText(120),
  category: z.enum(["hombre", "mujer", "ninos", "sol", "promociones"]),
  description: optText(1000),
  image_url: optImage,
  price: z.number().min(0).max(1_000_000).nullable(),
  status: z.enum(["disponible", "agotado"]),
  featured: z.boolean(),
  active: z.boolean(),
  sort_order: order,
});

const promotion = z
  .object({
    id,
    title: reqText(120),
    description: optText(600),
    banner_url: optImage,
    start_date: date,
    end_date: z
      .string()
      .nullish()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Fecha no válida"),
    active: z.boolean(),
    sort_order: order,
  })
  .refine((p) => p.end_date === null || p.end_date >= p.start_date,  "La fecha fin debe ser posterior a la fecha inicio");

const galleryImage = z.object({ id, image_url: reqImage, caption: optText(160), sort_order: order });

const teamMember = z.object({
  id,
  name: reqText(100),
  role: optText(100),
  bio: optText(500),
  photo_url: optImage,
  sort_order: order,
  active: z.boolean(),
});

const testimonial = z.object({
  id,
  name: reqText(100),
  comment: reqText(1000),
  photo_url: optImage,
  rating: z.number().int().min(1).max(5),
  source: z.enum(["google", "local"]).default("local"),
  date_label: optText(40),
  sort_order: order,
  active: z.boolean(),
});

export const COLLECTIONS = {
  slides: slide,
  services: service,
  products: product,
  promotions: promotion,
  gallery: galleryImage,
  team: teamMember,
  testimonials: testimonial,
} as const;

export type CollectionName = keyof typeof COLLECTIONS;

export function isCollection(name: string): name is CollectionName {
  return Object.prototype.hasOwnProperty.call(COLLECTIONS, name);
}
