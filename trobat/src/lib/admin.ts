import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "trobat_admin";

function password() {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  if (process.env.NODE_ENV !== "production") return "trobat-admin";
  return null; // a producció, sense contrasenya no hi ha panell
}

function sign(value: string) {
  const secret = process.env.SESSION_SECRET || `trobat:${password()}`;
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function checkPassword(input: string) {
  const p = password();
  if (!p) return false;
  const a = Buffer.from(sign(input));
  const b = Buffer.from(sign(p));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startAdminSession() {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const value = `${exp}.${sign(`admin.${exp}`)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!password()) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(`admin.${exp}`);
  return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Cal iniciar sessió com a personal autoritzat.");
}

export const adminConfigured = () => password() !== null;
export const usingDevPassword = () => !process.env.ADMIN_PASSWORD && process.env.NODE_ENV !== "production";
