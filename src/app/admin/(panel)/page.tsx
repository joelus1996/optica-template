import Link from "next/link";
import { CheckCircle2, Glasses, GitBranch, Images, Megaphone, MessageSquareQuote, PackageX, Settings, SlidersHorizontal, Star } from "lucide-react";
import { PageTitle } from "@/components/admin/admin-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/admin-auth";
import { getCollection, getSettings } from "@/lib/data";
import { todayISO } from "@/lib/utils";
import type { GalleryImage, HeroSlide, Product, Promotion, Testimonial } from "@/types";

export default async function DashboardPage() {
  await requireAdminPage();
  const [settings, products, promotions, gallery, testimonials, slides] = await Promise.all([
    getSettings(),
    getCollection<Product>("products"),
    getCollection<Promotion>("promotions"),
    getCollection<GalleryImage>("gallery"),
    getCollection<Testimonial>("testimonials"),
    getCollection<HeroSlide>("slides"),
  ]);
  const today = todayISO();
  const activeTestimonials = testimonials.filter((t) => t.active);
  const avg = activeTestimonials.length ? activeTestimonials.reduce((s, t) => s + t.rating, 0) / activeTestimonials.length : 0;

  const stats = [
    { label: "Productos activos", value: products.filter((p) => p.active).length, hint: `${products.length} en total`, icon: Glasses, href: "/admin/productos" },
    { label: "Productos agotados", value: products.filter((p) => p.status === "agotado").length, hint: "Marcados como agotado", icon: PackageX, href: "/admin/productos" },
    {
      label: "Promociones vigentes",
      value: promotions.filter((p) => p.active && p.start_date <= today && (!p.end_date || p.end_date >= today)).length,
      hint: `${promotions.filter((p) => p.active && p.start_date > today).length} programadas`,
      icon: Megaphone,
      href: "/admin/promociones",
    },
    { label: "Slides en portada", value: slides.filter((s) => s.active).length, hint: "Carrusel principal", icon: SlidersHorizontal, href: "/admin/hero" },
    { label: "Fotos en galería", value: gallery.length, hint: "Imágenes publicadas", icon: Images, href: "/admin/galeria" },
    { label: "Testimonios", value: activeTestimonials.length, hint: avg ? `Promedio ${avg.toFixed(1)} ★` : "Sin calificaciones", icon: MessageSquareQuote, href: "/admin/testimonios" },
  ];

  const checks = [
    { ok: Boolean(settings.whatsapp_number), label: "Número de WhatsApp configurado" },
    { ok: Boolean(settings.logo_url), label: "Logo subido" },
    { ok: Boolean(settings.address && settings.map_embed_url), label: "Dirección y mapa" },
    { ok: products.some((p) => p.active), label: "Al menos un producto activo" },
  ];

  return (
    <>
      <PageTitle title={`Hola 👋`} description={`Administra el contenido de ${settings.business_name}.`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, hint, icon: Icon, href }) => (
          <Link key={label} href={href} className="group">
            <Card className="transition-shadow group-hover:shadow-lg">
              <CardContent className="flex items-center gap-4 p-5">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-6" />
                </span>
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-semibold tracking-tight">{value}</p>
                  <p className="text-xs text-muted-foreground">{hint}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="size-5 text-primary" /> Lista de verificación
            </CardTitle>
            <CardDescription>Revisa que lo esencial esté completo antes de publicar.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className={c.ok ? "size-4 text-emerald-500" : "size-4 text-muted-foreground/40"} />
                  <span className={c.ok ? "" : "text-muted-foreground"}>{c.label}</span>
                </li>
              ))}
            </ul>
            <Link href="/admin/configuracion" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              <Settings className="size-4" /> Ir a Textos y datos
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="size-5 text-primary" /> Publicar los cambios
            </CardTitle>
            <CardDescription>
              Los cambios se guardan en <code>data/*.json</code> y <code>public/uploads</code> de tu PC. Para que se vean en el dominio:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-xl bg-muted p-4 text-xs leading-relaxed">
              {`git add data public/uploads\ngit commit -m "Actualizar contenido"\ngit push`}
            </pre>
            <p className="mt-3 text-sm text-muted-foreground">Vercel detecta el push y publica la nueva versión en 1–2 minutos.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
