import type { SeoSettings, SiteSettings } from "@/types";

/** Valores por defecto: se usan si falta algún campo en data/settings.json o data/seo.json. */
export const DEFAULT_SETTINGS: SiteSettings = {
  business_name: "Óptica T&T",
  slogan: "Cuidamos tu visión, realzamos tu estilo",
  logo_url: null,
  logo_dark_url: null,
  phone: "+51 999 999 999",
  whatsapp_number: "51999999999",
  whatsapp_message: "Hola, quisiera más información",
  email: "contacto@opticatyt.com",
  address: "Av. Principal 123, Lima, Perú",
  schedule: "Lun - Sáb: 9:00 am - 8:00 pm",
  map_embed_url: "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1sPlaza%20de%20Armas%20de%20Lima",
  map_link: "https://maps.google.com/?q=Plaza%20de%20Armas%20de%20Lima",
  hero_badge: "Nueva colección 2026",
  hero_title: "Ve el mundo con claridad y estilo",
  hero_subtitle: "Examen visual computarizado, monturas de diseño y lentes a tu medida.",
  about_title: "Más de 15 años cuidando tu visión",
  about_history:
    "Óptica T&T nació en 2011 como un pequeño taller familiar con una idea clara: que cada persona vea bien y se sienta segura con sus lentes. Hoy contamos con equipos de medición computarizada, un laboratorio propio y un equipo de optómetras certificados.",
  about_mission: "Brindar soluciones visuales de alta calidad con atención personalizada, tecnología moderna y precios justos.",
  about_vision: "Ser la óptica de referencia de la región por nuestra excelencia profesional, innovación y confianza.",
  about_image_url: "/uploads/demo/1582142306909-195724d33ffc.webp",
  years_experience: 15,
  happy_clients: 10000,
  facebook_url: "https://facebook.com",
  instagram_url: "https://instagram.com",
  tiktok_url: null,
  footer_text: "Tu óptica de confianza.",
  google_rating: null,
  google_reviews_count: null,
  google_reviews_url: null,
  google_write_review_url: null,
};

export const DEFAULT_SEO: SeoSettings = {
  meta_title: "Óptica T&T | Lentes, monturas y examen visual",
  meta_description:
    "Óptica T&T: examen visual computarizado, lentes de medida, lentes de sol y monturas de marca. Reserva tu cita por WhatsApp.",
  keywords: "óptica, lentes, monturas, examen visual, lentes de sol, lentes de medida",
  og_title: null,
  og_description: null,
  og_image_url: null,
  site_url: null,
  allow_indexing: true,
  robots_disallow: "/admin",
  google_site_verification: null,
};
