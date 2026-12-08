"use client";

import { Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/admin/image-uploader";
import { SERVICE_ICONS } from "@/lib/service-icons";
import { cn } from "@/lib/utils";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "select" | "switch" | "image" | "rating" | "icon" | "email" | "url";
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  section?: string;
  aspect?: string;
  maxWidth?: number;
  rows?: number;
  full?: boolean;
};

export type FormValues = Record<string, unknown>;

export function FieldInput({
  field,
  value,
  onChange,
  disabled,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}) {
  const id = `f-${field.name}`;
  const str = value === null || value === undefined ? "" : String(value);
  const wide = field.full || field.type === "textarea" || field.type === "image" || field.type === "icon";

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = <Textarea id={id} value={str} rows={field.rows ?? 4} placeholder={field.placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "number":
      control = (
        <Input
          id={id}
          type="number"
          step="any"
          value={str}
          placeholder={field.placeholder}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        />
      );
      break;
    case "select":
      control = (
        <NativeSelect id={id} value={str} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </NativeSelect>
      );
      break;
    case "switch":
      return (
        <div className={cn("flex items-center justify-between gap-4 rounded-xl border p-3.5", wide && "sm:col-span-2")}>
          <div>
            <Label htmlFor={id}>{field.label}</Label>
            {field.help && <p className="mt-1 text-xs text-muted-foreground">{field.help}</p>}
          </div>
          <Switch id={id} checked={Boolean(value)} disabled={disabled} onCheckedChange={onChange} />
        </div>
      );
    case "image":
      control = disabled ? null : (
        <ImageUploader value={(value as string) || null} onChange={onChange} section={field.section ?? "general"} aspect={field.aspect} maxWidth={field.maxWidth} />
      );
      break;
    case "rating":
      control = (
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" disabled={disabled} onClick={() => onChange(n)} aria-label={`${n} estrellas`}>
              <Star className={cn("size-7 transition-colors", n <= Number(value ?? 0) ? "fill-gold text-gold" : "text-muted-foreground/30")} />
            </button>
          ))}
        </div>
      );
      break;
    case "icon":
      control = (
        <div className="grid grid-cols-7 gap-2">
          {Object.entries(SERVICE_ICONS).map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              title={name}
              disabled={disabled}
              onClick={() => onChange(name)}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl border transition-colors hover:bg-accent",
                value === name && "border-primary bg-primary/10 text-primary"
              )}
            >
              <Icon className="size-5" />
            </button>
          ))}
        </div>
      );
      break;
    default:
      control = (
        <Input
          id={id}
          type={field.type === "date" ? "date" : field.type === "email" ? "email" : field.type === "url" ? "url" : "text"}
          value={str}
          placeholder={field.placeholder}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div className={cn("grid content-start gap-2", wide && "sm:col-span-2")}>
      <Label htmlFor={id}>
        {field.label}
        {field.required && <span className="text-destructive">*</span>}
      </Label>
      {control}
      {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
    </div>
  );
}

/** Devuelve el primer campo requerido vacío (o null). */
export function missingRequired(fields: FieldDef[], values: FormValues) {
  return fields.find((f) => f.required && (values[f.name] === null || values[f.name] === undefined || values[f.name] === "")) ?? null;
}

/** Convierte "" a null para columnas opcionales. */
export function normalizeValues(fields: FieldDef[], values: FormValues) {
  const out: FormValues = {};
  for (const f of fields) {
    const v = values[f.name];
    out[f.name] = v === "" ? null : v;
  }
  return out;
}
