import { ExternalLink, PenLine, Quote, Star } from "lucide-react";
import { GoogleIcon } from "@/components/icons/google";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";
import type { SiteSettings, Testimonial } from "@/types";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)} aria-label={`${rating} de 5 estrellas`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-4", i < rating ? "fill-gold text-gold" : "text-muted-foreground/30")} />
      ))}
    </div>
  );
}

export function Testimonials({ testimonials, settings }: { testimonials: Testimonial[]; settings: SiteSettings }) {
  const reviewsUrl = settings.google_reviews_url || settings.map_link;
  const writeUrl = settings.google_write_review_url || reviewsUrl;
  const rating = settings.google_rating;
  if (testimonials.length === 0 && !rating) return null;
  return (
    <section id="testimonios" className="bg-muted/40 py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Testimonios" title="Lo que dicen nuestros clientes" />
        {rating ? (
          <div className="mx-auto -mt-4 mb-12 flex max-w-xl flex-col items-center gap-5 rounded-3xl border bg-card p-6 text-center shadow-sm sm:flex-row sm:text-left">
            <div className="flex items-center gap-4">
              <GoogleIcon className="size-10 shrink-0" />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-semibold tracking-tight">{rating.toFixed(1)}</span>
                  <Stars rating={Math.round(rating)} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {settings.google_reviews_count ? `${settings.google_reviews_count} opiniones en Google` : "Calificación en Google"}
                </p>
              </div>
            </div>
            {reviewsUrl && (
              <div className="flex flex-wrap justify-center gap-2 sm:ml-auto sm:flex-col">
                <Button asChild size="sm" variant="outline">
                  <a href={reviewsUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink /> Ver en Google
                  </a>
                </Button>
                {writeUrl && (
                  <Button asChild size="sm">
                    <a href={writeUrl} target="_blank" rel="noopener noreferrer">
                      <PenLine /> Escribir opinión
                    </a>
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : null}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.id} className="relative flex flex-col rounded-3xl border bg-card p-7 shadow-sm">
              {t.source === "google" ? (
                <GoogleIcon className="absolute top-6 right-6 size-6" />
              ) : (
                <Quote className="absolute top-6 right-6 size-8 text-primary/15" />
              )}
              <div className="flex items-center gap-3">
                <Stars rating={t.rating} />
                {t.date_label && <span className="text-xs text-muted-foreground">{t.date_label}</span>}
              </div>
              <blockquote className="mt-4 flex-1 whitespace-pre-line text-foreground/90">“{t.comment}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {t.photo_url ? (
                  <SmartImage src={t.photo_url} alt={t.name} width={44} height={44} className="size-11 rounded-full object-cover" />
                ) : (
                  <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    {t.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span>
                  <span className="block font-medium">{t.name}</span>
                  {t.source === "google" && <span className="block text-xs text-muted-foreground">Opinión de Google</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
