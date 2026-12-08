import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SESSION_COOKIE, isAdminEnabled, verifySessionToken } from "@/lib/session";

export async function isAuthenticated() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** Para páginas del panel: 404 si el panel está deshabilitado, redirige al login si no hay sesión. */
export async function requireAdminPage() {
  if (!isAdminEnabled()) notFound();
  if (!(await isAuthenticated())) redirect("/admin/login");
}

/** Para Server Actions: las acciones se pueden invocar directamente por POST, así que se verifica siempre. */
export async function assertAdmin() {
  if (!isAdminEnabled() || !(await isAuthenticated())) {
    throw new Error("No autorizado");
  }
}
