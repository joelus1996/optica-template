export type ProductCategory = "hombre" | "mujer" | "ninos" | "sol" | "promociones";
export type ProductStatus = "disponible" | "agotado";

export interface SiteSettings {
  business_name: string;
  slogan: string | null;
  logo_url: string | null;
  logo_dark_url: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  whatsapp_message: string | null;
  email: string | null;
  address: string | null;
  schedule: string | null;
  map_embed_url: string | null;
  map_link: string | null;
  hero_badge: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  about_title: string | null;
  about_history: string | null;
  about_mission: string | null;
  about_vision: string | null;
  about_image_url: string | null;
  years_experience: number | null;
  happy_clients: number | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  footer_text: string | null;
  google_rating: number | null;
  google_reviews_count: number | null;
  google_reviews_url: string | null;
  google_write_review_url: string | null;
}

export interface SeoSettings {
  meta_title: string | null;
  meta_description: string | null;
  keywords: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  site_url: string | null;
  allow_indexing: boolean;
  robots_disallow: string | null;
  google_site_verification: string | null;
}

export interface HeroSlide {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  sort_order: number;
  active: boolean;
}

export interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  sort_order: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string | null;
  image_url: string | null;
  price: number | null;
  status: ProductStatus;
  featured: boolean;
  active: boolean;
  sort_order: number;
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  banner_url: string | null;
  start_date: string;
  /** null = sin fecha límite. */
  end_date: string | null;
  active: boolean;
  sort_order: number;
}

export interface GalleryImage {
  id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string | null;
  bio: string | null;
  photo_url: string | null;
  sort_order: number;
  active: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  comment: string;
  photo_url: string | null;
  rating: number;
  source?: "google" | "local";
  date_label?: string | null;
  sort_order: number;
  active: boolean;
}

export interface SiteContent {
  settings: SiteSettings;
  slides: HeroSlide[];
  services: Service[];
  products: Product[];
  promotions: Promotion[];
  gallery: GalleryImage[];
  team: TeamMember[];
  testimonials: Testimonial[];
}
