"use server";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin-auth";
import { COLLECTIONS, isCollection, seoSchema, settingsSchema } from "@/lib/schemas";
import { SESSION_COOKIE, authConfigError, createSessionToken, getAdminUser, isAdminEnabled, sessionCookieOptions } from "@/lib/session";
import { UPLOADS_DIR, readJson, writeJson } from "@/lib/store";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

/* ------------------------------------------------------------------ */
/* Login con límite de intentos                                        */
/* ------------------------------------------------------------------ */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; first: number }>();

function safeEqual(a: string, b: string) {
  // Se comparan hashes de igual longitud para no filtrar información por tiempos de respuesta.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export type LoginState = { error: string } | null;

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminEnabled()) return { error: "Panel deshabilitado" };
  const configError = authConfigError();
  if (configError) return { error: configError };

  const ip = await clientIp();
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && now - entry.first < WINDOW_MS && entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((WINDOW_MS - (now - entry.first)) / 60000);
    return { error: `Demasiados intentos. Inténtalo de nuevo en ${minutes} min.` };
  }

  const user = String(formData.get("user") ?? "").slice(0, 100);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const userOk = safeEqual(user, getAdminUser());
  const passOk = safeEqual(password, process.env.ADMIN_PASSWORD ?? "");

  if (!userOk || !passOk) {
    const current = entry && now - entry.first < WINDOW_MS ? entry : { count: 0, first: now };
    attempts.set(ip, { ...current, count: current.count + 1 });
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Usuario o contraseña incorrectos" };
  }

  attempts.delete(ip);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(), sessionCookieOptions);
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Guardado de contenido                                               */
/* ------------------------------------------------------------------ */

function publish() {
  revalidatePath("/", "layout");
}

function firstError(error: z.ZodError) {
  const issue = error.issues[0];
  const where = issue?.path.filter((p) => typeof p === "string").join(".");
  return where ? `${where}: ${issue.message}` : (issue?.message ?? "Datos no válidos");
}

/** Error con mensaje seguro para mostrar al usuario. */
class UserError extends Error {}

async function guarded<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    await assertAdmin();
    return { ok: true, data: await fn() };
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, error: firstError(error) };
    if (error instanceof UserError) return { ok: false, error: error.message };
    console.error("[admin]", error);
    return { ok: false, error: error instanceof Error && error.message === "No autorizado" ? "Sesión expirada. Vuelve a iniciar sesión." : "No se pudo guardar" };
  }
}

const newId = () => randomBytes(8).toString("hex");

export async function saveCollection(name: string, items: unknown) {
  return guarded(async () => {
    if (!isCollection(name)) throw new UserError("Colección no válida");
    if (!Array.isArray(items)) throw new UserError("Datos no válidos");
    const withIds = items.map((item, i) => ({
      ...(item as Record<string, unknown>),
      id: (item as { id?: string }).id || newId(),
      sort_order: i + 1,
    }));
    const parsed = z.array(COLLECTIONS[name] as z.ZodTypeAny).max(500).parse(withIds);
    await writeJson(name, parsed);
    publish();
    return parsed as Record<string, unknown>[];
  });
}

export async function saveSettings(values: unknown) {
  return guarded(async () => {
    const current = await readJson<Record<string, unknown>>("settings", {});
    const parsed = settingsSchema.parse({ ...current, ...(values as object) });
    await writeJson("settings", parsed);
    publish();
    return parsed;
  });
}

export async function saveSeo(values: unknown) {
  return guarded(async () => {
    const current = await readJson<Record<string, unknown>>("seo", {});
    const parsed = seoSchema.parse({ ...current, ...(values as object) });
    await writeJson("seo", parsed);
    publish();
    return parsed;
  });
}

/* ------------------------------------------------------------------ */
/* Imágenes en /public/uploads                                         */
/* ------------------------------------------------------------------ */

const MAX_UPLOAD = 5 * 1024 * 1024;
const SECTION_RE = /^[a-z]{2,20}$/;

/** Detecta el tipo real del archivo por su firma (no se confía en el nombre ni en el MIME enviado). */
function detectImage(bytes: Uint8Array): "jpg" | "png" | "webp" | "gif" | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(0, 4) === "GIF8") return "gif";
  return null;
}

export async function uploadImage(formData: FormData) {
  return guarded(async () => {
    const file = formData.get("file");
    const section = String(formData.get("section") ?? "general");
    if (!(file instanceof File)) throw new UserError("Archivo no recibido");
    if (!SECTION_RE.test(section)) throw new UserError("Sección no válida");
    if (file.size === 0 || file.size > MAX_UPLOAD) throw new UserError("La imagen debe pesar menos de 5 MB");

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectImage(bytes);
    if (!ext) throw new UserError("Formato no permitido. Usa JPG, PNG, WebP o GIF.");

    const dir = path.join(UPLOADS_DIR, section);
    await fs.mkdir(dir, { recursive: true });
    const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
    await fs.writeFile(path.join(dir, name), bytes, { flag: "wx" });
    return { url: `/uploads/${section}/${name}`, size: bytes.length };
  });
}

export type UploadInfo = { url: string; size: number; modified: string; used: boolean };

const DATA_FILES = ["settings", "seo", ...Object.keys(COLLECTIONS)];

async function usedImages() {
  const all = await Promise.all(DATA_FILES.map((n) => readJson<unknown>(n, null)));
  return JSON.stringify(all);
}

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : Promise.resolve(/\.(webp|jpe?g|png|gif|avif)$/i.test(e.name) ? [path.join(dir, e.name)] : [])))
  );
  return nested.flat();
}

export async function listUploads() {
  return guarded(async () => {
    const [files, used] = await Promise.all([walk(UPLOADS_DIR), usedImages()]);
    const items = await Promise.all(
      files.map(async (file): Promise<UploadInfo> => {
        const stat = await fs.stat(file);
        const url = `/uploads/${path.relative(UPLOADS_DIR, file).split(path.sep).join("/")}`;
        return { url, size: stat.size, modified: stat.mtime.toISOString(), used: used.includes(`"${url}"`) };
      })
    );
    return items.sort((a, b) => b.modified.localeCompare(a.modified));
  });
}

export async function deleteUpload(url: string) {
  return guarded(async () => {
    if (typeof url !== "string" || !/^\/uploads\/[a-zA-Z0-9/_.-]+$/.test(url) || url.includes("..")) throw new UserError("Ruta no válida");
    const target = path.resolve(UPLOADS_DIR, url.replace(/^\/uploads\//, ""));
    if (!target.startsWith(UPLOADS_DIR + path.sep)) throw new UserError("Ruta no válida");
    if ((await usedImages()).includes(`"${url}"`)) throw new UserError("La imagen está en uso. Quítala primero del contenido.");
    await fs.unlink(target);
    return true;
  });
}
