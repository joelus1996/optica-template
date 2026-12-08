import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import { ContactForm } from "@/components/site/contact-form";
import { toMapEmbedUrl } from "@/lib/maps";
import type { SiteSettings } from "@/types";

export function Contact({ settings }: { settings: SiteSettings }) {
  const mapsLink = settings.map_link || (settings.address ? `https://maps.google.com/?q=${encodeURIComponent(settings.address)}` : null);
  const embed = toMapEmbedUrl(settings.map_embed_url, settings.address);

  const items = [
    { icon: MapPin, label: "Dirección", value: settings.address, href: mapsLink },
    { icon: Phone, label: "Teléfono", value: settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : null },
    { icon: Mail, label: "Correo", value: settings.email, href: settings.email ? `mailto:${settings.email}` : null },
    { icon: Clock, label: "Horario", value: settings.schedule, href: null },
  ].filter((i) => i.value);

  return (
    <>
      <section id="ubicacion" className="py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Ubicación" title="Visítanos" description={settings.address} />
          {embed && (
            <div className="overflow-hidden rounded-3xl border shadow-sm">
              <iframe
                src={embed}
                title={`Mapa de ${settings.business_name}`}
                className="h-[420px] w-full grayscale-[30%] dark:invert-[90%] dark:hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          )}
          {mapsLink && (
            <div className="mt-6 flex justify-center">
              <Button asChild variant="outline">
                <a href={mapsLink} target="_blank" rel="noopener noreferrer">
                  <ExternalLink /> Abrir en Google Maps
                </a>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section id="contacto" className="bg-muted/40 py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <SectionHeading align="left" eyebrow="Contacto" title="Reserva tu cita" description="Escríbenos y te responderemos a la brevedad." />
            <ul className="space-y-5">
              {items.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    {href ? (
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium hover:text-primary">
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <ContactForm whatsapp={settings.whatsapp_number} email={settings.email} />
          </div>
        </div>
      </section>
    </>
  );
}
