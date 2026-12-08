"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { cn, whatsappLink } from "@/lib/utils";
import type { HeroSlide, SiteSettings } from "@/types";

const INTERVAL = 6000;

export function Hero({ settings, slides }: { settings: SiteSettings; slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((dir: number) => setIndex((i) => (i + dir + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = setInterval(() => go(1), INTERVAL);
    return () => clearInterval(id);
  }, [count, paused, go]);

  const current = slides[index];

  return (
    <section id="inicio" className="relative isolate overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="absolute inset-0 -z-10">
        {slides.map((slide, i) => (
          <SmartImage
            key={slide.id}
            src={slide.image_url}
            alt={slide.title ?? settings.business_name}
            fill
            priority={i === 0}
            sizes="100vw"
            className={cn("object-cover transition-all duration-[1200ms] ease-out", i === index ? "scale-100 opacity-100" : "scale-105 opacity-0")}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="container-page flex min-h-[78vh] items-center py-24 md:min-h-[86vh]">
        <div className="max-w-2xl text-white">
          {settings.hero_badge && (
            <span className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-md">
              <Sparkles className="size-4 text-gold" /> {settings.hero_badge}
            </span>
          )}
          <h1 className="animate-fade-up text-4xl font-semibold tracking-tight text-balance [animation-delay:100ms] sm:text-6xl lg:text-7xl">
            {settings.hero_title}
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-lg text-white/80 [animation-delay:200ms] sm:text-xl">{settings.hero_subtitle}</p>
          {current?.title && (
            <p key={current.id} className="animate-fade-up mt-4 text-sm font-medium tracking-wide text-white/70 uppercase">
              {current.title}
              {current.subtitle && <span className="text-white/50"> — {current.subtitle}</span>}
            </p>
          )}
          <div className="animate-fade-up mt-10 flex flex-col gap-3 [animation-delay:300ms] sm:flex-row">
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappLink(settings.whatsapp_number, settings.whatsapp_message ?? undefined)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-5" /> Escríbenos por WhatsApp
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:text-white">
              <Link href="#contacto">
                <CalendarCheck className="size-5" /> Reservar cita
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-10 z-10">
          <div className="container-page flex items-center justify-between">
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  aria-label={`Ir a la imagen ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn("h-1.5 rounded-full bg-white/50 transition-all", i === index ? "w-10 bg-white" : "w-4 hover:bg-white/80")}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" aria-label="Anterior" onClick={() => go(-1)} className="border-white/30 bg-black/20 text-white backdrop-blur-md hover:bg-white/20 hover:text-white">
                <ChevronLeft />
              </Button>
              <Button size="icon" variant="outline" aria-label="Siguiente" onClick={() => go(1)} className="border-white/30 bg-black/20 text-white backdrop-blur-md hover:bg-white/20 hover:text-white">
                <ChevronRight />
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
