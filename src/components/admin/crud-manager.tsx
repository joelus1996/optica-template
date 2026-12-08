"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImageOff, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { SmartImage } from "@/components/smart-image";
import { FieldInput, missingRequired, normalizeValues, type FieldDef, type FormValues } from "@/components/admin/field-input";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { saveCollection } from "@/app/admin/actions";
import type { CollectionName } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export type Row = { id: string; sort_order?: number; [key: string]: unknown };

export type CrudConfig = {
  collection: CollectionName;
  singular: string;
  fields: FieldDef[];
  defaults: FormValues;
  titleField: string;
  imageField?: string;
  subtitle?: (row: Row) => string | null | undefined;
  badges?: (row: Row) => { label: string; variant?: "default" | "secondary" | "success" | "warning" | "destructive" | "outline" }[];
  toggleField?: string;
  sortable?: boolean;
  searchFields?: string[];
  filter?: { field: string; label: string; options: { value: string; label: string }[] };
  dialogClassName?: string;
  validate?: (values: FormValues) => string | null;
};

export function CrudManager({ config, initialRows }: { config: CrudConfig; initialRows: Row[] }) {
  const [rows, setRows] = useState<Row[]>(() => [...initialRows].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Row | null>(null);

  /** Guarda la lista completa en data/<colección>.json; si falla, restaura la anterior. */
  const persist = async (next: Row[], success: string) => {
    const previous = rows;
    setRows(next);
    const result = await saveCollection(config.collection, next);
    if (!result.ok) {
      setRows(previous);
      toast.error(result.error);
      return false;
    }
    setRows(result.data as Row[]);
    toast.success(success);
    return true;
  };

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter && config.filter && r[config.filter.field] !== filter) return false;
      if (!term) return true;
      return (config.searchFields ?? [config.titleField]).some((f) => String(r[f] ?? "").toLowerCase().includes(term));
    });
  }, [rows, query, filter, config]);

  const canDrag = Boolean(config.sortable) && !query && !filter;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const oldIndex = rows.findIndex((r) => r.id === active.id);
    const newIndex = rows.findIndex((r) => r.id === over.id);
    void persist(arrayMove(rows, oldIndex, newIndex), "Orden actualizado");
  };

  const toggle = (row: Row) => {
    if (!config.toggleField) return;
    const next = !row[config.toggleField];
    void persist(
      rows.map((r) => (r.id === row.id ? { ...r, [config.toggleField!]: next } : r)),
      next ? "Activado" : "Desactivado"
    );
  };

  const remove = async () => {
    if (!toDelete) return;
    const ok = await persist(rows.filter((r) => r.id !== toDelete.id), `${capitalize(config.singular)} eliminado`);
    if (ok) setToDelete(null);
  };

  const save = async (values: Row, isNew: boolean) => {
    const next = isNew ? [...rows, values] : rows.map((r) => (r.id === values.id ? values : r));
    return persist(next, isNew ? `${capitalize(config.singular)} creado` : "Cambios guardados");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar…" className="pl-10" />
        </div>
        {config.filter && (
          <NativeSelect value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:w-52" aria-label={config.filter.label}>
            <option value="">{config.filter.label}: todas</option>
            {config.filter.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
        )}
        <Button onClick={() => setCreating(true)}>
          <Plus /> Nuevo {config.singular}
        </Button>
      </div>

      {config.sortable && (
        <p className="text-xs text-muted-foreground">
          {canDrag ? "Arrastra los elementos desde el ícono ⠿ para cambiar el orden en la web." : "Limpia la búsqueda y filtros para reordenar."}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border bg-card">
        {visible.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">No hay registros todavía.</div>
        ) : (
          <DndContext id={`dnd-${config.collection}`} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={visible.map((r) => r.id)} strategy={verticalListSortingStrategy}>
              <ul className="divide-y">
                {visible.map((row) => (
                  <SortableRow
                    key={row.id}
                    row={row}
                    config={config}
                    draggable={canDrag}
                    onEdit={() => setEditing(row)}
                    onDelete={() => setToDelete(row)}
                    onToggle={() => toggle(row)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <EditDialog
        key={editing?.id ?? (creating ? "new" : "closed")}
        open={creating || editing !== null}
        row={editing}
        config={config}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSave={async (values) => {
          const ok = await save(values, !editing);
          if (ok) {
            setCreating(false);
            setEditing(null);
          }
          return ok;
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`¿Eliminar ${config.singular}?`}
        description={`Se eliminará "${String(toDelete?.[config.titleField] ?? "")}". Las imágenes quedan en Multimedia por si las necesitas.`}
        onConfirm={remove}
      />
    </div>
  );
}

function SortableRow({
  row,
  config,
  draggable,
  onEdit,
  onDelete,
  onToggle,
}: {
  row: Row;
  config: CrudConfig;
  draggable: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id, disabled: !draggable });
  const image = config.imageField ? (row[config.imageField] as string | null) : null;
  const active = config.toggleField ? Boolean(row[config.toggleField]) : true;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-3 bg-card p-3 sm:gap-4 sm:p-4", isDragging && "relative z-10 shadow-xl", !active && "opacity-60")}
    >
      {config.sortable && (
        <button
          type="button"
          className={cn("touch-none rounded-lg p-1 text-muted-foreground", draggable ? "cursor-grab hover:bg-accent active:cursor-grabbing" : "cursor-not-allowed opacity-30")}
          aria-label="Arrastrar para reordenar"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-5" />
        </button>
      )}
      {config.imageField && (
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-16">
          {image ? (
            <SmartImage src={image} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <ImageOff className="absolute inset-0 m-auto size-5 text-muted-foreground" />
          )}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{String(row[config.titleField] ?? "Sin título")}</p>
        {config.subtitle?.(row) && <p className="truncate text-sm text-muted-foreground">{config.subtitle(row)}</p>}
        {config.badges && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {config.badges(row).map((b) => (
              <Badge key={b.label} variant={b.variant ?? "secondary"}>
                {b.label}
              </Badge>
            ))}
          </div>
        )}
      </div>
      {config.toggleField && <Switch checked={active} onCheckedChange={onToggle} aria-label={active ? "Desactivar" : "Activar"} />}
      <Button size="icon-sm" variant="ghost" onClick={onEdit} aria-label="Editar">
        <Pencil />
      </Button>
      <Button size="icon-sm" variant="ghost" onClick={onDelete} aria-label="Eliminar" className="text-destructive hover:text-destructive">
        <Trash2 />
      </Button>
    </li>
  );
}

function EditDialog({
  open,
  row,
  config,
  onClose,
  onSave,
}: {
  open: boolean;
  row: Row | null;
  config: CrudConfig;
  onClose: () => void;
  onSave: (values: Row) => Promise<boolean>;
}) {
  const [values, setValues] = useState<FormValues>(() => (row ? { ...row } : { ...config.defaults }));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const missing = missingRequired(config.fields, values);
    if (missing) return toast.error(`El campo "${missing.label}" es obligatorio`);
    const invalid = config.validate?.(values);
    if (invalid) return toast.error(invalid);

    setSaving(true);
    const payload = normalizeValues(config.fields, values);
    await onSave({ ...(row ?? {}), ...payload, id: row?.id ?? "" } as Row);
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className={cn("sm:max-w-2xl", config.dialogClassName)}>
        <DialogHeader>
          <DialogTitle>{row ? `Editar ${config.singular}` : `Nuevo ${config.singular}`}</DialogTitle>
          <DialogDescription>Los cambios se guardan en los archivos JSON del proyecto.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 sm:grid-cols-2">
          {config.fields.map((field) => (
            <FieldInput key={field.name} field={field} value={values[field.name]} onChange={(v) => setValues((s) => ({ ...s, [field.name]: v }))} />
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="animate-spin" />} Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
