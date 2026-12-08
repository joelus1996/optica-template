import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

const FILE_RE = /^[a-z]+$/;

function filePath(name: string) {
  if (!FILE_RE.test(name)) throw new Error("Nombre de archivo no permitido");
  return path.join(DATA_DIR, `${name}.json`);
}

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(filePath(name), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`[store] No se pudo leer data/${name}.json`, error);
    return fallback;
  }
}

// Serializa las escrituras para evitar que dos guardados simultáneos se pisen.
let queue: Promise<unknown> = Promise.resolve();

export function writeJson(name: string, value: unknown): Promise<void> {
  const run = async () => {
    const target = filePath(name);
    const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    await fs.rename(tmp, target);
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}
