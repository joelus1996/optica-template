"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { SectionHeading } from "@/components/site/section-heading";
import type { GalleryImage } from "@/types";

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;
  const go = useCallback((dir: number) => setOpen((i) => (i === null ? i : (i + dir + count) % count)), [count]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  if (count === 0) return null;
  const current = open !== null ? images[open] : null;

  return (
    <section id="galeria" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Galería" title="Conoce nuestro espacio" />
        <div className="columns-2 gap-4 md:columns-3 [&>*]:mb-4">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setOpen(i)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-muted"
              aria-label={`Ampliar ${img.caption ?? "imagen"}`}
            >
              <SmartImage
                src={img.image_url}
                alt={img.caption ?? "Galería"}
                width={800}
                height={i % 3 === 0 ? 1000 : 600}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-4 text-left text-sm text-white opacity-0 transition-opacity group-hover:opacity-100">
                {img.caption}
                <Expand className="size-4 shrink-0" />
              </span>
            </button>
          ))}
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-5xl border-none bg-transparent p-0 shadow-none sm:max-w-5xl [&>button]:text-white">
          <DialogTitle className="sr-only">{current?.caption ?? "Imagen ampliada"}</DialogTitle>
          {current && (
            <div className="relative">
              <SmartImage src={current.image_url} alt={current.caption ?? "Imagen"} width={1600} height={1100} sizes="90vw" className="max-h-[82vh] w-full rounded-2xl object-contain" />
              {current.caption && <p className="mt-3 text-center text-sm text-white">{current.caption}</p>}
              {count > 1 && (
                <>
                  <Button size="icon" variant="secondary" aria-label="Anterior" onClick={() => go(-1)} className="absolute top-1/2 left-3 -translate-y-1/2 opacity-90">
                    <ChevronLeft />
                  </Button>
                  <Button size="icon" variant="secondary" aria-label="Siguiente" onClick={() => go(1)} className="absolute top-1/2 right-3 -translate-y-1/2 opacity-90">
                    <ChevronRight />
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
