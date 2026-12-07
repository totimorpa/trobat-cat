"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { items, claims, supportMessages } from "@/lib/db/schema";
import { CATEGORY_IDS, CUSTODY_IDS, municipi } from "@/lib/catalog";
import { buildSearchText, newRef, newToken } from "@/lib/ids";
import { deleteImage, saveImage } from "@/lib/storage";
import { getItemByToken } from "@/lib/queries";
import { DEMO_COOKIE, isDemoMode } from "@/lib/demo";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/admin";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";

export type FormState = {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
};

const str = (max: number) => z.string().trim().max(max);
const coord = z.union([z.literal(""), z.coerce.number().min(-180).max(180)]);
const fieldErrors = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));
const isBot = (fd: FormData) => String(fd.get("web") ?? "") !== "";
const langOf = (fd: FormData): Lang => {
  const l = fd.get("lang");
  return isLang(l) ? l : "ca";
};
const num = (v: number | "") => (v === "" ? null : v);

/* ---------------- Mode demostració ---------------- */

export async function setDemoMode(on: boolean) {
  const c = await cookies();
  if (on) c.set(DEMO_COOKIE, "1", { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  else c.delete(DEMO_COOKIE);
  revalidatePath("/", "layout");
}

/* ---------------- Reportar un objecte trobat ---------------- */

function reportSchema(lang: Lang) {
  const e = getDict(lang).err;
  return z
    .object({
      title: str(90).min(3, e.title),
      category: z.enum(CATEGORY_IDS, { message: e.category }),
      description: str(1200),
      privateDetails: str(1200),
      municipalityCode: z.string().refine((c) => !!municipi(c), e.place),
      placeFound: str(220),
      placeDetail: str(160),
      foundLat: coord,
      foundLon: coord,
      foundOn: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, e.date)
        .refine((d) => new Date(d) <= new Date(Date.now() + 86400000), e.future),
      custodyType: z.enum(CUSTODY_IDS, { message: e.custody }),
      custodyName: str(140),
      custodyAddress: str(220),
      custodyLat: coord,
      custodyLon: coord,
      custodyHours: str(160),
      custodyPhone: str(40),
      reporterName: str(80),
      reporterEmail: z.union([z.literal(""), z.email(e.email)]),
      reporterPhone: str(40),
    })
    .superRefine((v, ctx) => {
      if (v.custodyType !== "particular") {
        if (v.custodyName.length < 3) ctx.addIssue({ code: "custom", path: ["custodyName"], message: e.custodyName });
        if (v.custodyAddress.length < 3) ctx.addIssue({ code: "custom", path: ["custodyAddress"], message: e.custodyAddress });
      } else if (!v.reporterEmail && !v.reporterPhone) {
        ctx.addIssue({ code: "custom", path: ["reporterEmail"], message: e.personalContact });
      }
    });
}

const REPORT_KEYS = [
  "title", "category", "description", "privateDetails", "municipalityCode", "placeFound", "placeDetail", "foundLat",
  "foundLon", "foundOn", "custodyType", "custodyName", "custodyAddress", "custodyLat", "custodyLon", "custodyHours",
  "custodyPhone", "reporterName", "reporterEmail", "reporterPhone",
];

export async function createReport(_prev: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  const t = getDict(lang);
  if (isBot(fd)) return { error: t.err.generic };
  const raw = Object.fromEntries(REPORT_KEYS.map((k) => [k, typeof fd.get(k) === "string" ? String(fd.get(k)) : ""]));
  const parsed = reportSchema(lang).safeParse(raw);
  if (!parsed.success) return { error: t.err.review, fields: fieldErrors(parsed.error) };
  const v = parsed.data;

  let photoUrl: string | null = null;
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoUrl = await saveImage(photo, lang);
    } catch (e) {
      return { error: (e as Error).message, fields: { photo: (e as Error).message } };
    }
  }

  // Si no s'ha triat una adreça, situem l'objecte al centre del municipi
  const m = municipi(v.municipalityCode)!;
  const foundLat = num(v.foundLat) ?? m.y;
  const foundLon = num(v.foundLon) ?? m.x;
  const placeFound = [v.placeDetail, v.placeFound].filter(Boolean).join(" · ") || m.n;
  const personal = v.custodyType === "particular";

  const ref = newRef();
  const token = newToken();
  const db = await getDb();
  await db.insert(items).values({
    title: v.title,
    category: v.category,
    description: v.description,
    privateDetails: v.privateDetails,
    municipalityCode: v.municipalityCode,
    provinceCode: v.municipalityCode.slice(0, 2),
    placeFound,
    foundLat,
    foundLon,
    foundOn: v.foundOn,
    custodyType: v.custodyType,
    custodyName: personal ? "" : v.custodyName,
    custodyAddress: personal ? "" : v.custodyAddress,
    custodyLat: personal ? null : num(v.custodyLat),
    custodyLon: personal ? null : num(v.custodyLon),
    custodyHours: personal ? "" : v.custodyHours,
    custodyPhone: personal ? "" : v.custodyPhone,
    reporterName: v.reporterName,
    reporterEmail: v.reporterEmail,
    reporterPhone: v.reporterPhone,
    ref,
    manageToken: token,
    photoUrl,
    isDemo: await isDemoMode(),
    lang,
    searchText: buildSearchText({ ...v, placeFound, custodyName: v.custodyName, ref }),
  });
  revalidatePath("/", "layout");
  redirect(href(lang, `/gestio/${token}?nou=1`));
}

/* ---------------- Reclamar un objecte ---------------- */

function claimSchema(lang: Lang) {
  const e = getDict(lang).err;
  return z
    .object({
      name: str(80).min(2, e.name),
      email: z.union([z.literal(""), z.email(e.email)]),
      phone: str(40),
      proof: str(2000).min(20, e.proof),
      lostOn: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
      consent: z.literal("on", { message: e.consent }),
    })
    .refine((v) => v.email || v.phone, { path: ["email"], message: e.contact });
}

export async function createClaim(ref: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  const t = getDict(lang);
  if (isBot(fd)) return { error: t.err.generic };
  const parsed = claimSchema(lang).safeParse({ name: "", email: "", phone: "", proof: "", lostOn: "", ...Object.fromEntries(fd) });
  if (!parsed.success) return { error: t.err.review, fields: fieldErrors(parsed.error) };
  const db = await getDb();
  const [item] = await db.select({ id: items.id, status: items.status }).from(items).where(eq(items.ref, ref));
  if (!item || item.status === "amagat") return { error: t.err.gone };
  if (item.status === "retornat") return { error: t.err.returned };
  const v = parsed.data;
  await db.insert(claims).values({
    itemId: item.id,
    name: v.name,
    email: v.email,
    phone: v.phone,
    proof: v.proof,
    lostOn: v.lostOn || null,
  });
  return { ok: true };
}

/* ---------------- Gestió per a qui l'ha reportat (enllaç privat) ---------------- */

async function ownedItem(token: string) {
  const item = await getItemByToken(token);
  if (!item) throw new Error("Invalid link");
  return item;
}

export async function setClaimStatus(token: string, claimId: number, status: "acceptada" | "rebutjada" | "pendent") {
  const item = await ownedItem(token);
  const db = await getDb();
  await db.update(claims).set({ status }).where(and(eq(claims.id, claimId), eq(claims.itemId, item.id)));
  if (status === "acceptada" && item.status === "custodiat") {
    await db.update(items).set({ status: "reclamat", updatedAt: new Date() }).where(eq(items.id, item.id));
  }
  revalidatePath("/", "layout");
}

export async function setItemReturned(token: string, returned: boolean) {
  const item = await ownedItem(token);
  const db = await getDb();
  await db
    .update(items)
    .set({ status: returned ? "retornat" : "custodiat", returnedAt: returned ? new Date() : null, updatedAt: new Date() })
    .where(eq(items.id, item.id));
  revalidatePath("/", "layout");
}

export async function deleteOwnItem(token: string, lang: Lang) {
  const item = await ownedItem(token);
  const db = await getDb();
  await db.delete(items).where(eq(items.id, item.id));
  await deleteImage(item.photoUrl);
  revalidatePath("/", "layout");
  redirect(href(lang, "/"));
}

/* ---------------- Suport ---------------- */

function supportSchema(lang: Lang) {
  const e = getDict(lang).err;
  return z.object({
    name: str(80).min(2, e.name),
    email: z.email(e.supportEmail),
    topic: z.enum(["sense-proves", "reclamacio", "objecte-incorrecte", "altres"]),
    itemRef: str(20),
    message: str(3000).min(10, e.supportMsg),
  });
}

export async function sendSupport(_prev: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  const t = getDict(lang);
  if (isBot(fd)) return { error: t.err.generic };
  const parsed = supportSchema(lang).safeParse({ name: "", email: "", topic: "altres", itemRef: "", message: "", ...Object.fromEntries(fd) });
  if (!parsed.success) return { error: t.err.review, fields: fieldErrors(parsed.error) };
  const db = await getDb();
  await db.insert(supportMessages).values({ ...parsed.data, itemRef: parsed.data.itemRef.toUpperCase() });
  return { ok: true };
}

/* ---------------- Administració ---------------- */

export async function adminLogin(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!checkPassword(String(fd.get("password") ?? ""))) return { error: "Contrasenya incorrecta." };
  await startAdminSession();
  redirect(href(langOf(fd), "/admin"));
}

export async function adminLogout(lang: Lang) {
  await endAdminSession();
  redirect(href(lang, "/admin"));
}

export async function adminSetStatus(id: number, status: "custodiat" | "reclamat" | "retornat" | "amagat") {
  await requireAdmin();
  const db = await getDb();
  await db
    .update(items)
    .set({ status, updatedAt: new Date(), returnedAt: status === "retornat" ? new Date() : null })
    .where(eq(items.id, id));
  revalidatePath("/", "layout");
}

export async function adminDeleteItem(id: number) {
  await requireAdmin();
  const db = await getDb();
  const [gone] = await db.delete(items).where(eq(items.id, id)).returning({ photoUrl: items.photoUrl });
  await deleteImage(gone?.photoUrl ?? null);
  revalidatePath("/", "layout");
}

export async function adminSetClaim(id: number, status: "acceptada" | "rebutjada") {
  await requireAdmin();
  const db = await getDb();
  const [c] = await db.update(claims).set({ status }).where(eq(claims.id, id)).returning();
  if (c && status === "acceptada") {
    await db
      .update(items)
      .set({ status: "reclamat", updatedAt: new Date() })
      .where(and(eq(items.id, c.itemId), eq(items.status, "custodiat")));
  }
  revalidatePath("/", "layout");
}

export async function adminCloseSupport(id: number, open: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(supportMessages).set({ status: open ? "obert" : "tancat" }).where(eq(supportMessages.id, id));
  revalidatePath("/", "layout");
}
