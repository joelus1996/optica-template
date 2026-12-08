"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { SmartImage } from "@/components/smart-image";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUploader } from "@/components/admin/image-uploader";
import { deleteUpload, type UploadInfo } from "@/app/admin/actions";
import { formatBytes } from "@/lib/utils";

export function MediaLibrary({ items }: { items: UploadInfo[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "used" | "unused">("all");
  const [toDelete, setToDelete] = useState<UploadInfo | null>(null);

  const visible = useMemo(() => items.filter((i) => filter === "all" || (filter === "used" ? i.used : !i.used)), [items, filter]);
  const total = items.reduce((s, i) => s + i.size, 0);

  const remove = async () => {
    if (!toDelete) return;
    const result = await deleteUpload(toDelete.url);
    if (!result.ok) return toast.error(result.error);
    toast.success("Imagen eliminada");
    setToDelete(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 rounded-2xl border bg-card p-5 md:grid-cols-[320px_1fr] md:items-center">
        <ImageUploader value={null} section="general" aspect="aspect-[3/2]" onChange={(url) => url && router.refresh()} />
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">{items.length} imágenes</span> · {formatBytes(total)} en <code>public/uploads</code>
          </p>
          <p>Las imágenes se comprimen a WebP antes de guardarse. Las que estén en uso no se pueden eliminar: primero quítalas del contenido.</p>
        </div>
      </div>

      <div className="flex justify-end">
        <NativeSelect value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="sm:w-52" aria-label="Filtrar">
          <option value="all">Todas</option>
          <option value="used">En uso</option>
          <option value="unused">Sin usar</option>
        </NativeSelect>
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">No hay imágenes.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => (
            <li key={item.url} className="overflow-hidden rounded-2xl border bg-card">
              <div className="relative aspect-square bg-muted">
                <SmartImage src={item.url} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
                <Badge variant={item.used ? "success" : "secondary"} className="absolute top-2 left-2">
                  {item.used ? "En uso" : "Sin usar"}
                </Badge>
              </div>
              <div className="flex items-center gap-1 p-2">
                <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={item.url}>
                  {formatBytes(item.size)} · {item.url.split("/").pop()}
                </p>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Copiar ruta"
                  onClick={() => navigator.clipboard.writeText(item.url).then(() => toast.success("Ruta copiada"))}
                >
                  <Copy />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Eliminar"
                  disabled={item.used}
                  className="text-destructive hover:text-destructive"
                  onClick={() => setToDelete(item)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="¿Eliminar imagen?"
        description="Se borrará el archivo de public/uploads. Esta acción no se puede deshacer."
        onConfirm={remove}
      />
    </div>
  );
}
