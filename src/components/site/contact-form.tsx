"use client";

import { useRef, useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { whatsappLink } from "@/lib/utils";

type Errors = Partial<Record<"name" | "phone" | "email" | "message", string>>;
type Values = Record<keyof Errors, string>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.length < 2) e.name = "Ingresa tu nombre";
  else if (v.name.length > 80) e.name = "Máximo 80 caracteres";
  if (v.phone && !/^[+\d\s()-]{6,20}$/.test(v.phone)) e.phone = "Teléfono no válido";
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "Correo no válido";
  if (v.message.length < 5) e.message = "Cuéntanos en qué podemos ayudarte";
  else if (v.message.length > 1000) e.message = "Máximo 1000 caracteres";
  return e;
}

/**
 * Formulario de contacto sin servidor: arma el mensaje y lo envía por WhatsApp o por correo.
 * No almacena datos personales en el sitio.
 */
export function ContactForm({ whatsapp, email }: { whatsapp: string | null; email: string | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  const read = (): Values | null => {
    const data = new FormData(formRef.current!);
    const values = Object.fromEntries(["name", "phone", "email", "message"].map((k) => [k, String(data.get(k) ?? "").trim()])) as Values;
    const errs = validate(values);
    setErrors(errs);
    return Object.keys(errs).length ? null : values;
  };

  const compose = (v: Values) =>
    [`Hola, soy ${v.name}.`, v.message, v.phone && `Teléfono: ${v.phone}`, v.email && `Correo: ${v.email}`].filter(Boolean).join("\n");

  const sendWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    const v = read();
    if (v) window.open(whatsappLink(whatsapp, compose(v)), "_blank", "noopener,noreferrer");
  };

  const sendEmail = () => {
    const v = read();
    if (v && email) window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Consulta web - ${v.name}`)}&body=${encodeURIComponent(compose(v))}`;
  };

  return (
    <form ref={formRef} onSubmit={sendWhatsapp} className="grid gap-4 rounded-3xl border bg-card p-6 shadow-sm sm:p-8" noValidate>
      <Field id="name" label="Nombre" error={errors.name}>
        <Input id="name" name="name" placeholder="Tu nombre" autoComplete="name" maxLength={80} required aria-invalid={!!errors.name} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="phone" label="Teléfono" error={errors.phone}>
          <Input id="phone" name="phone" type="tel" placeholder="+51 999 999 999" autoComplete="tel" maxLength={20} aria-invalid={!!errors.phone} />
        </Field>
        <Field id="email" label="Correo" error={errors.email}>
          <Input id="email" name="email" type="email" placeholder="tu@correo.com" autoComplete="email" maxLength={120} aria-invalid={!!errors.email} />
        </Field>
      </div>
      <Field id="message" label="Mensaje" error={errors.message}>
        <Textarea id="message" name="message" rows={5} maxLength={1000} placeholder="¿En qué podemos ayudarte? Ej.: quiero reservar un examen visual" required aria-invalid={!!errors.message} />
      </Field>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" variant="whatsapp" className="flex-1">
          <WhatsAppIcon className="size-4" /> Enviar por WhatsApp
        </Button>
        {email && (
          <Button type="button" variant="outline" onClick={sendEmail} className="flex-1">
            <Mail /> Enviar por correo
          </Button>
        )}
      </div>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
