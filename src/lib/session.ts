/**
 * Sesión del panel administrativo: token firmado con HMAC-SHA256 guardado en una cookie httpOnly.
 * Usa Web Crypto para funcionar tanto en el middleware (Edge) como en el servidor (Node).
 */

export const SESSION_COOKIE = "optica_admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 horas

/**
 * El panel solo funciona en desarrollo (npm run dev) salvo que se habilite explícitamente
 * con ADMIN_ENABLED=true (por ejemplo, en un servidor propio con disco persistente).
 */
export function isAdminEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.ADMIN_ENABLED === "true";
}

export function getAdminUser() {
  return process.env.ADMIN_USER?.trim() || "admin";
}

/** Devuelve el motivo si la configuración de seguridad no es válida (o null si todo está bien). */
export function authConfigError(): string | null {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  if (password.length < 10) return "Define ADMIN_PASSWORD (mínimo 10 caracteres) en el archivo .env.local";
  if (secret.length < 32) return "Define SESSION_SECRET (mínimo 32 caracteres aleatorios) en el archivo .env.local";
  return null;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

// Al cambiar la contraseña o el secreto, todas las sesiones abiertas quedan invalidadas.
async function getKey() {
  const material = `${process.env.SESSION_SECRET}::${process.env.ADMIN_PASSWORD}`;
  return crypto.subtle.importKey("raw", encoder.encode(material), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

type Payload = { sub: string; iat: number; exp: number };

export async function createSessionToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: Payload = { sub: getAdminUser(), iat: now, exp: now + SESSION_MAX_AGE };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await getKey(), encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || authConfigError()) return false;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return false;
  try {
    const valid = await crypto.subtle.verify("HMAC", await getKey(), fromBase64Url(signature), encoder.encode(body));
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as Payload;
    return payload.sub === getAdminUser() && typeof payload.exp === "number" && payload.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
