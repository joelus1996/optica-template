"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { Logo } from "@/components/site/logo";
import { cn, whatsappLink } from "@/lib/utils";
import type { SiteSettings } from "@/types";

const NAV = [
  { href: "#inicio", label: "Inicio" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#servicios", label: "Servicios" },
  { href: "#catalogo", label: "Catálogo" },
  { href: "#promociones", label: "Promociones" },
  { href: "#galeria", label: "Galería" },
  { href: "#contacto", label: "Contacto" },
];

export function Header({ settings }: { settings: SiteSettings }) {
  const [scrolled, setScrolled] = useState(false);
  const waHref = whatsappLink(settings.whatsapp_number, settings.whatsapp_message ?? undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-foreground text-background md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 opacity-90 hover:opacity-100">
                <Phone className="size-3.5" /> {settings.phone}
              </a>
            )}
            {settings.schedule && (
              <span className="flex items-center gap-1.5 opacity-90">
                <Clock className="size-3.5" /> {settings.schedule}
              </span>
            )}
          </div>
          {settings.slogan && <span className="opacity-75">{settings.slogan}</span>}
        </div>
      </div>

      <div className={cn("border-b transition-all duration-300", scrolled ? "glass border-border shadow-sm" : "border-transparent bg-background")}>
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo {...settings} />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button asChild variant="whatsapp" size="sm" className="hidden sm:inline-flex">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </a>
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menú">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle className="sr-only">Menú</SheetTitle>
                <Logo {...settings} />
                <nav className="mt-6 flex flex-col gap-1" aria-label="Móvil">
                  {NAV.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link href={item.href} className="rounded-xl px-4 py-3 text-base font-medium hover:bg-accent">
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto space-y-3 text-sm text-muted-foreground">
                  {settings.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="size-4" /> {settings.phone}
                    </p>
                  )}
                  {settings.schedule && (
                    <p className="flex items-center gap-2">
                      <Clock className="size-4" /> {settings.schedule}
                    </p>
                  )}
                  <Button asChild variant="whatsapp" className="w-full">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="size-4" /> Escríbenos por WhatsApp
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
