"use client";

export const ACCEPTED_IMAGES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_INPUT = 25 * 1024 * 1024;

/**
 * Redimensiona y convierte la imagen a WebP en el navegador (Canvas nativo, sin librerías).
 * Los GIF se suben tal cual para conservar la animación.
 */
export async function compressImage(file: File, maxWidth = 1920, quality = 0.82): Promise<File> {
  if (!ACCEPTED_IMAGES.includes(file.type)) throw new Error("Formato no permitido. Usa JPG, PNG, WebP o GIF.");
  if (file.size > MAX_INPUT) throw new Error("La imagen es demasiado grande (máx. 25 MB)");
  if (file.type === "image/gif") return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Tu navegador no permite procesar imágenes");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  if (!blob || blob.type !== "image/webp") return file;
  if (blob.size >= file.size && scale === 1) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}
