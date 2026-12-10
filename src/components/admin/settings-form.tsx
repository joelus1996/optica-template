"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldInput, missingRequired, normalizeValues, type FieldDef, type FormValues } from "@/components/admin/field-input";
import { saveSeo, saveSettings } from "@/app/admin/actions";

export type FieldGroup = { title: string; description?: string; fields: FieldDef[] };

const SETTINGS_GROUPS: FieldGroup[] = [
  {
    title: "Identidad",
    description: "Nombre, eslogan y logo de la óptica.",
    fields: [
      { name: "business_name", label: "Nombre de la óptica", type: "text", required: true },
      { name: "slogan", label: "Eslogan", type: "text" },
      { name: "logo_url", label: "Logo (tema claro)", type: "image", section: "logo", aspect: "aspect-[3/1]", maxWidth: 600, help: "PNG o WebP con fondo transparente. Si no subes logo se muestra el nombre." },
      { name: "logo_dark_url", label: "Logo (tema oscuro, opcional)", type: "image", section: "logo", aspect: "aspect-[3/1]", maxWidth: 600 },
    ],
  },
  {
    title: "Contacto y WhatsApp",
    fields: [
      { name: "whatsapp_number", label: "Número de WhatsApp", type: "text", placeholder: "51999999999", help: "Con código de país y sin espacios ni '+'. Ej.: 51987654321" },
      { name: "whatsapp_message", label: "Mensaje predeterminado de WhatsApp", type: "text" },
      { name: "phone", label: "Teléfono visible", type: "text", placeholder: "+51 999 999 999" },
      { name: "email", label: "Correo", type: "email" },
      { name: "schedule", label: "Horario", type: "text", placeholder: "Lun - Sáb: 9:00 am - 8:00 pm" },
      { name: "address", label: "Dirección", type: "text" },
    ],
  },
  {
    title: "Mapa",
    description: "Pega el enlace de tu local en Google Maps (barra de direcciones o Compartir → Insertar un mapa). Se convierte automáticamente. Si lo dejas vacío se usa la dirección.",
    fields: [
      { name: "map_embed_url", label: "Enlace de Google Maps para el mapa", type: "url", full: true, placeholder: "https://www.google.com/maps/place/..." },
      { name: "map_link", label: "Enlace 'Abrir en Google Maps'", type: "url", full: true, placeholder: "https://maps.app.goo.gl/..." },
    ],
  },
  {
    title: "Portada (Hero)",
    fields: [
      { name: "hero_badge", label: "Etiqueta superior", type: "text", placeholder: "Nueva colección 2026" },
      { name: "hero_title", label: "Título principal", type: "text" },
      { name: "hero_subtitle", label: "Texto promocional", type: "textarea", rows: 2 },
    ],
  },
  {
    title: "Nosotros",
    fields: [
      { name: "about_title", label: "Título", type: "text", full: true },
      { name: "about_history", label: "Historia", type: "textarea", rows: 5 },
      { name: "about_mission", label: "Misión", type: "textarea", rows: 3 },
      { name: "about_vision", label: "Visión", type: "textarea", rows: 3 },
      { name: "years_experience", label: "Años de experiencia", type: "number" },
      { name: "happy_clients", label: "Pacientes atendidos", type: "number" },
      { name: "about_image_url", label: "Imagen de la sección", type: "image", section: "nosotros", aspect: "aspect-[4/3]", maxWidth: 1600 },
    ],
  },
  {
    title: "Opiniones de Google",
    description: "Copia la calificación y el número de opiniones de tu ficha de Google Maps. Las opiniones se añaden en «Testimonios» marcándolas como «Google». Deja vacía la calificación para ocultar el distintivo.",
    fields: [
      { name: "google_rating", label: "Calificación en Google (ej. 5.0)", type: "number", placeholder: "5.0" },
      { name: "google_reviews_count", label: "Número de opiniones", type: "number", placeholder: "43" },
      { name: "google_reviews_url", label: "Enlace a tu ficha / opiniones en Google Maps", type: "url", full: true, placeholder: "https://maps.app.goo.gl/..." },
      { name: "google_write_review_url", label: "Enlace «Escribir una opinión» (opcional)", type: "url", full: true, placeholder: "https://g.page/r/.../review", help: "En tu Perfil de Empresa de Google: «Pedir opiniones» → copia el enlace. Si lo dejas vacío se usa el enlace de la ficha." },
    ],
  },
  {
    title: "Redes sociales y pie de página",
    fields: [
      { name: "facebook_url", label: "Facebook", type: "url", placeholder: "https://facebook.com/..." },
      { name: "instagram_url", label: "Instagram", type: "url", placeholder: "https://instagram.com/..." },
      { name: "tiktok_url", label: "TikTok", type: "url", placeholder: "https://tiktok.com/@..." },
      { name: "footer_text", label: "Texto del pie de página", type: "text" },
    ],
  },
];

const SEO_GROUPS: FieldGroup[] = [
  {
    title: "Buscadores (Google)",
    fields: [
      { name: "meta_title", label: "Meta title", type: "text", full: true, help: "Recomendado: hasta 60 caracteres." },
      { name: "meta_description", label: "Meta description", type: "textarea", rows: 3, help: "Recomendado: 120–160 caracteres." },
      { name: "keywords", label: "Palabras clave (separadas por coma)", type: "textarea", rows: 2 },
      { name: "site_url", label: "URL del sitio", type: "url", placeholder: "https://www.opticatyt.com", help: "Se usa en el sitemap, las URLs canónicas y Open Graph." },
      { name: "google_site_verification", label: "Código de verificación de Google Search Console", type: "text" },
    ],
  },
  {
    title: "Open Graph (al compartir en redes)",
    fields: [
      { name: "og_title", label: "Título al compartir", type: "text", full: true },
      { name: "og_description", label: "Descripción al compartir", type: "textarea", rows: 2 },
      { name: "og_image_url", label: "Imagen al compartir (1200×630)", type: "image", section: "seo", aspect: "aspect-[1200/630]", maxWidth: 1200 },
    ],
  },
  {
    title: "Robots.txt y sitemap",
    description: "El sitemap se genera automáticamente en /sitemap.xml.",
    fields: [
      { name: "allow_indexing", label: "Permitir que Google indexe el sitio", type: "switch", full: true },
      { name: "robots_disallow", label: "Rutas bloqueadas (una por línea o separadas por coma)", type: "textarea", rows: 2, help: "/admin siempre se bloquea." },
    ],
  },
];

export function SettingsForm({ kind, initial }: { kind: "settings" | "seo"; initial: object }) {
  const groups = kind === "settings" ? SETTINGS_GROUPS : SEO_GROUPS;
  const fields = groups.flatMap((g) => g.fields);
  const [values, setValues] = useState<FormValues>(initial as FormValues);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = missingRequired(fields, values);
    if (missing) return toast.error(`El campo "${missing.label}" es obligatorio`);
    setSaving(true);
    const payload = normalizeValues(fields, values);
    const result = kind === "settings" ? await saveSettings(payload) : await saveSeo(payload);
    setSaving(false);
    if (!result.ok) return toast.error(result.error);
    setValues(result.data as FormValues);
    toast.success("Cambios guardados");
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {groups.map((group) => (
        <Card key={group.title}>
          <CardHeader>
            <CardTitle>{group.title}</CardTitle>
            {group.description && <CardDescription>{group.description}</CardDescription>}
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => (
              <FieldInput key={field.name} field={field} value={values[field.name]} onChange={(v) => setValues((s) => ({ ...s, [field.name]: v }))} />
            ))}
          </CardContent>
        </Card>
      ))}
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" disabled={saving} className="shadow-xl">
          {saving ? <Loader2 className="animate-spin" /> : <Save />} Guardar cambios
        </Button>
      </div>
    </form>
  );
}
