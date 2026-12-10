"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { SectionHeading } from "@/components/site/section-heading";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { formatDate, todayISO, whatsappLink } from "@/lib/utils";
import type { Promotion } from "@/types";

/**
 * La web se genera de forma estática, así que la vigencia se calcula también en el navegador:
 * una promoción programada aparece sola al llegar su fecha y una vencida desaparece.
 */
export function Promotions({ promotions: all, whatsapp, buildDate }: { promotions: Promotion[]; whatsapp: string | null; buildDate: string }) {
  const [today, setToday] = useState(buildDate);
  useEffect(() => setToday(todayISO()), []);
  const promotions = all.filter((p) => p.start_date <= today && (!p.end_date || p.end_date >= today));
  if (promotions.length === 0) return null;
  return (
    <section id="promociones" className="bg-muted/40 py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Promociones" title="Ofertas por tiempo limitado" description="Aprovecha nuestras promociones vigentes." />
        <div className="grid gap-6 md:grid-cols-2">
          {promotions.map((p) => (
            <article key={p.id} className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-3xl p-7 text-white shadow-lg sm:p-9">
              {p.banner_url ? (
                <SmartImage src={p.banner_url} alt={p.title} fill sizes="(min-width: 768px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary to-primary/60" />
              )}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <p className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur-md">
                <CalendarDays className="size-3.5" /> {p.end_date ? `${formatDate(p.start_date)} – ${formatDate(p.end_date)}` : "Sin fecha límite"}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{p.title}</h3>
              {p.description && <p className="mt-2 max-w-lg text-white/80">{p.description}</p>}
              <Button asChild variant="whatsapp" size="sm" className="mt-5 w-fit">
                <a href={whatsappLink(whatsapp, `Hola, quiero información sobre la promoción: ${p.title}`)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-4" /> Lo quiero
                </a>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
