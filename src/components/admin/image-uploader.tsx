"use client";

import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { uploadImage } from "@/app/admin/actions";
import { ACCEPTED_IMAGES, compressImage } from "@/lib/image-compress";
import { cn } from "@/lib/utils";

type Props = {
  value: string | null;
  onChange: (url: string | null) => void;
  section: string;
  aspect?: string;
  maxWidth?: number;
  className?: string;
};

/**
 * Selector de imagen con arrastrar y soltar, compresión automática (WebP),
 * vista previa y guardado en /public/uploads.
 */
export function ImageUploader({ value, onChange, section, aspect = "aspect-video", maxWidth, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setUploading(true);
    try {
      const compressed = await compressImage(file, maxWidth);
      const form = new FormData();
      form.append("file", compressed);
      form.append("section", section);
      const result = await uploadImage(form);
      if (!result.ok) throw new Error(result.error);
      onChange(result.data.url);
      toast.success(`Imagen optimizada y subida (${Math.round(result.data.size / 1024)} KB)`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo subir la imagen");
    } finally {
      setUploading(false);
      setLocalPreview(null);
      URL.revokeObjectURL(preview);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const shown = localPreview ?? value;

  return (
    <div className={cn("space-y-2", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !shown && inputRef.current?.click()}
        role={shown ? undefined : "button"}
        tabIndex={shown ? -1 : 0}
        onKeyDown={(e) => !shown && (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-muted/40 transition-colors",
          aspect,
          dragging ? "border-primary bg-primary/5" : "border-border",
          !shown && "cursor-pointer hover:border-primary/60 hover:bg-muted"
        )}
      >
        {shown ? (
          <>
            {localPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={localPreview} alt="Vista previa" className="absolute inset-0 size-full object-contain" />
            ) : (
              <SmartImage src={shown} alt="Vista previa" fill sizes="400px" className="object-contain" />
            )}
            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 text-sm backdrop-blur-sm">
                <Loader2 className="size-6 animate-spin text-primary" /> Optimizando y subiendo…
              </div>
            )}
            {dragging && <div className="absolute inset-0 flex items-center justify-center bg-primary/10 text-sm font-medium">Suelta para reemplazar</div>}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
            <ImagePlus className="size-8" />
            <p>
              <span className="font-medium text-foreground">Arrastra una imagen</span> o haz clic para seleccionar
            </p>
            <p className="text-xs">JPG, PNG, WebP o GIF · se comprime automáticamente</p>
          </div>
        )}
      </div>

      {shown && !uploading && (
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
            <RefreshCw /> Cambiar
          </Button>
          <Button type="button" size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onChange(null)}>
            <Trash2 /> Quitar
          </Button>
        </div>
      )}
      {!shown && (
        <Button type="button" size="sm" variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading}>
          <Upload /> Subir imagen
        </Button>
      )}

      <input ref={inputRef} type="file" accept={ACCEPTED_IMAGES.join(",")} className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
    </div>
  );
}
