import Link from "next/link";
import { Facebook, Instagram, Music2 } from "lucide-react";
import { Logo } from "@/components/site/logo";
import type { SiteSettings } from "@/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  const social = [
    { href: settings.facebook_url, icon: Facebook, label: "Facebook" },
    { href: settings.instagram_url, icon: Instagram, label: "Instagram" },
    { href: settings.tiktok_url, icon: Music2, label: "TikTok" },
  ].filter((s) => s.href);

  return (
    <footer className="border-t py-14">
      <div className="container-page grid gap-10 md:grid-cols-3">
        <div>
          <Logo {...settings} />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{settings.footer_text}</p>
          {social.length > 0 && (
            <div className="mt-5 flex gap-2">
              {social.map(({ href, icon: Icon, label }) => (
                <a key={label} href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-10 items-center justify-center rounded-full border transition-colors hover:bg-accent">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold">Navegación</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            {[
              ["#nosotros", "Nosotros"],
              ["#servicios", "Servicios"],
              ["#catalogo", "Catálogo"],
              ["#promociones", "Promociones"],
              ["#galeria", "Galería"],
              ["#contacto", "Contacto"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm text-muted-foreground">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Contacto</h3>
          <p>{settings.address}</p>
          <p className="mt-1">{settings.phone}</p>
          <p className="mt-1">{settings.email}</p>
          <p className="mt-1">{settings.schedule}</p>
        </div>
      </div>
      <div className="container-page mt-12 flex flex-col items-center justify-between gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} {settings.business_name}. Todos los derechos reservados.</p>
        <Link href="/admin" className="hover:text-foreground" prefetch={false}>
          Acceso administrativo
        </Link>
      </div>
    </footer>
  );
}
