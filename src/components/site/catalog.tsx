"use client";

import { useMemo, useState } from "react";
import { PackageSearch } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ProductCard } from "@/components/site/product-card";
import { CATEGORIES, cn } from "@/lib/utils";
import type { Product, ProductCategory } from "@/types";

type Filter = "todos" | ProductCategory;

export function Catalog({ products, whatsapp }: { products: Product[]; whatsapp: string | null }) {
  const [filter, setFilter] = useState<Filter>("todos");

  const filtered = useMemo(
    () => (filter === "todos" ? products : products.filter((p) => p.category === filter)),
    [filter, products]
  );

  const tabs: { value: Filter; label: string; count: number }[] = [
    { value: "todos", label: "Todos", count: products.length },
    ...CATEGORIES.map((c) => ({ ...c, count: products.filter((p) => p.category === c.value).length })),
  ];

  return (
    <section id="catalogo" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Catálogo" title="Encuentra tu estilo" description="Monturas y lentes seleccionados para cada persona y ocasión." />

        <div className="mb-10 flex justify-center">
          <div role="tablist" aria-label="Categorías" className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1">
            {tabs.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={filter === t.value}
                onClick={() => setFilter(t.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all",
                  filter === t.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
                <span className="text-xs opacity-60">{t.count}</span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed py-16 text-muted-foreground">
            <PackageSearch className="size-10" />
            <p>Pronto tendremos productos en esta categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} whatsapp={whatsapp} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
