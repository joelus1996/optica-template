"use client";

import { CrudManager, type CrudConfig, type Row } from "@/components/admin/crud-manager";
import type { CollectionName } from "@/lib/schemas";
import { CATEGORIES, categoryLabel, formatDate, formatPrice, todayISO } from "@/lib/utils";

const heroConfig: CrudConfig = {
  collection: "slides",
  singular: "slide",
  titleField: "title",
  imageField: "image_url",
  sortable: true,
  toggleField: "active",
  subtitle: (r) => r.subtitle as string,
  defaults: { title: "", subtitle: "", image_url: null, active: true },
  fields: [
    { name: "image_url", label: "Imagen (recomendado 1920×1080)", type: "image", required: true, section: "hero", aspect: "aspect-[16/9]", maxWidth: 2400 },
    { name: "title", label: "Título", type: "text", placeholder: "Nueva colección" },
    { name: "subtitle", label: "Subtítulo", type: "text", placeholder: "Monturas de diseño" },
    { name: "active", label: "Visible en la web", type: "switch" },
  ],
};

const servicesConfig: CrudConfig = {
  collection: "services",
  singular: "servicio",
  titleField: "title",
  imageField: "image_url",
  sortable: true,
  toggleField: "active",
  searchFields: ["title", "description"],
  subtitle: (r) => r.description as string,
  defaults: { title: "", description: "", icon: "Eye", image_url: null, active: true },
  fields: [
    { name: "title", label: "Nombre del servicio", type: "text", required: true, full: true },
    { name: "description", label: "Descripción", type: "textarea", rows: 3 },
    { name: "icon", label: "Ícono", type: "icon" },
    { name: "image_url", label: "Imagen (opcional)", type: "image", section: "servicios", aspect: "aspect-[16/9]" },
    { name: "active", label: "Visible en la web", type: "switch" },
  ],
};

const productsConfig: CrudConfig = {
  collection: "products",
  singular: "producto",
  titleField: "name",
  imageField: "image_url",
  sortable: true,
  toggleField: "active",
  searchFields: ["name", "description"],
  filter: { field: "category", label: "Categoría", options: CATEGORIES },
  subtitle: (r) => [categoryLabel(r.category as string), formatPrice(r.price as number | null)].filter(Boolean).join(" · "),
  badges: (r) => [
    r.status === "agotado" ? { label: "Agotado", variant: "destructive" } : { label: "Disponible", variant: "success" },
    ...(r.featured ? [{ label: "Destacado", variant: "warning" as const }] : []),
  ],
  defaults: { name: "", category: "hombre", description: "", image_url: null, price: null, status: "disponible", featured: false, active: true },
  fields: [
    { name: "image_url", label: "Imagen del producto", type: "image", section: "productos", aspect: "aspect-square", maxWidth: 1400 },
    { name: "name", label: "Nombre", type: "text", required: true },
    { name: "category", label: "Categoría", type: "select", required: true, options: CATEGORIES },
    { name: "price", label: "Precio (S/) — opcional", type: "number", placeholder: "Dejar vacío para 'Consultar'" },
    {
      name: "status",
      label: "Estado",
      type: "select",
      required: true,
      options: [
        { value: "disponible", label: "Disponible" },
        { value: "agotado", label: "Agotado" },
      ],
    },
    { name: "description", label: "Descripción", type: "textarea", rows: 3 },
    { name: "featured", label: "Producto destacado", type: "switch" },
    { name: "active", label: "Activo (visible en la web)", type: "switch" },
  ],
};

function promoStatus(r: Row) {
  const today = todayISO();
  if (!r.active) return { label: "Inactiva", variant: "secondary" as const };
  if (r.end_date && (r.end_date as string) < today) return { label: "Vencida", variant: "destructive" as const };
  if ((r.start_date as string) > today) return { label: "Programada", variant: "warning" as const };
  return { label: "Vigente", variant: "success" as const };
}

const promotionsConfig: CrudConfig = {
  collection: "promotions",
  singular: "promoción",
  titleField: "title",
  imageField: "banner_url",
  sortable: true,
  toggleField: "active",
  searchFields: ["title", "description"],
  subtitle: (r) => `${formatDate(r.start_date as string)} – ${r.end_date ? formatDate(r.end_date as string) : "Sin fecha límite"}`,
  badges: (r) => [promoStatus(r)],
  validate: (v) => (v.end_date && (v.end_date as string) < (v.start_date as string) ? "La fecha fin debe ser posterior a la fecha inicio" : null),
  defaults: { title: "", description: "", banner_url: null, start_date: todayISO(), end_date: "", active: true },
  fields: [
    { name: "banner_url", label: "Banner (recomendado 1200×800)", type: "image", section: "promociones", aspect: "aspect-[3/2]" },
    { name: "title", label: "Título", type: "text", required: true, full: true },
    { name: "description", label: "Descripción", type: "textarea", rows: 3 },
    { name: "start_date", label: "Fecha inicio", type: "date", required: true },
    { name: "end_date", label: "Fecha fin", type: "date", help: "Déjala vacía si la promoción no tiene fecha límite." },
    { name: "active", label: "Activa", type: "switch" },
  ],
};

const teamConfig: CrudConfig = {
  collection: "team",
  singular: "integrante",
  titleField: "name",
  imageField: "photo_url",
  sortable: true,
  toggleField: "active",
  subtitle: (r) => r.role as string,
  defaults: { name: "", role: "", bio: "", photo_url: null, active: true },
  fields: [
    { name: "photo_url", label: "Foto", type: "image", section: "equipo", aspect: "aspect-[4/3]", maxWidth: 1000 },
    { name: "name", label: "Nombre", type: "text", required: true },
    { name: "role", label: "Cargo", type: "text", placeholder: "Optómetra" },
    { name: "bio", label: "Descripción breve", type: "textarea", rows: 3 },
    { name: "active", label: "Visible en la web", type: "switch" },
  ],
};

const testimonialsConfig: CrudConfig = {
  collection: "testimonials",
  singular: "testimonio",
  titleField: "name",
  imageField: "photo_url",
  sortable: true,
  toggleField: "active",
  searchFields: ["name", "comment"],
  subtitle: (r) => r.comment as string,
  badges: (r) => [
    { label: `${"★".repeat(Number(r.rating))}${"☆".repeat(5 - Number(r.rating))}`, variant: "warning" },
    ...(r.source === "google" ? [{ label: "Google", variant: "secondary" as const }] : []),
  ],
  defaults: { name: "", comment: "", photo_url: null, rating: 5, source: "google", date_label: "", active: true },
  fields: [
    { name: "name", label: "Nombre del cliente", type: "text", required: true },
    { name: "rating", label: "Calificación", type: "rating", required: true },
    {
      name: "source",
      label: "Origen",
      type: "select",
      required: true,
      options: [
        { value: "google", label: "Opinión de Google" },
        { value: "local", label: "Testimonio propio" },
      ],
    },
    { name: "date_label", label: "Fecha (opcional)", type: "text", placeholder: "Hace un mes / Nov 2026" },
    { name: "comment", label: "Comentario", type: "textarea", required: true, rows: 4 },
    { name: "photo_url", label: "Foto (opcional)", type: "image", section: "testimonios", aspect: "aspect-square", maxWidth: 400, full: false },
    { name: "active", label: "Visible en la web", type: "switch" },
  ],
};

const galleryConfig: CrudConfig = {
  collection: "gallery",
  singular: "imagen",
  titleField: "caption",
  imageField: "image_url",
  sortable: true,
  searchFields: ["caption"],
  defaults: { image_url: null, caption: "" },
  fields: [
    { name: "image_url", label: "Imagen", type: "image", required: true, section: "galeria", aspect: "aspect-[4/3]", maxWidth: 1600 },
    { name: "caption", label: "Descripción (opcional)", type: "text", full: true, placeholder: "Nuestra tienda" },
  ],
};

const CONFIGS = {
  slides: heroConfig,
  services: servicesConfig,
  products: productsConfig,
  promotions: promotionsConfig,
  gallery: galleryConfig,
  team: teamConfig,
  testimonials: testimonialsConfig,
} satisfies Record<CollectionName, CrudConfig>;

/** Las configuraciones incluyen funciones, por eso se eligen aquí (cliente) a partir del nombre. */
export function CollectionManager({ collection, rows }: { collection: CollectionName; rows: Row[] }) {
  return <CrudManager config={CONFIGS[collection]} initialRows={rows} />;
}
