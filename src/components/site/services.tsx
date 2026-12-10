import { SmartImage } from "@/components/smart-image";
import { SectionHeading } from "@/components/site/section-heading";
import { getServiceIcon } from "@/lib/service-icons";
import type { Service } from "@/types";

export function Services({ services }: { services: Service[] }) {
  if (services.length === 0) return null;
  return (
    <section id="servicios" className="bg-muted/40 py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Servicios" title="Todo para tu visión en un solo lugar" description="Profesionales certificados y lunas con tecnologia de última generación." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = getServiceIcon(s.icon);
            return (
              <article key={s.id} className="group relative overflow-hidden rounded-3xl border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                {s.image_url && (
                  <div className="relative -mx-7 -mt-7 mb-6 aspect-[16/9] overflow-hidden">
                    <SmartImage src={s.image_url} alt={s.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                )}
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                {s.description && <p className="mt-2 text-muted-foreground">{s.description}</p>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
