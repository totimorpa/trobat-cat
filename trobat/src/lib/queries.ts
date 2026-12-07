import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "./db";
import { items, claims, supportMessages, type Item } from "./db/schema";
import { ACTIVE_STATUSES, PUBLIC_STATUSES, normalize } from "./catalog";

/** Camps que es poden mostrar en públic (mai dades privades ni el token). */
export type PublicItem = Omit<
  Item,
  "privateDetails" | "reporterName" | "reporterEmail" | "reporterPhone" | "manageToken" | "searchText"
>;

export function toPublic(i: Item): PublicItem {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { privateDetails, reporterName, reporterEmail, reporterPhone, manageToken, searchText, ...rest } = i;
  if (rest.custodyType === "particular") {
    rest.custodyAddress = "";
    rest.custodyPhone = "";
    rest.custodyLat = null;
    rest.custodyLon = null;
  }
  return rest;
}

export type SearchFilters = {
  demo?: boolean;
  /** Prop d'un punt: [lon, lat], radi en km, i codi del municipi del punt */
  near?: { lon: number; lat: number; km: number; code?: string } | null;
  q?: string;
  categoria?: string;
  provincia?: string;
  municipi?: string;
  des?: string;
  fins?: string;
  retornats?: boolean;
  pagina?: number;
};

export const PAGE_SIZE = 18;

const distanceKm = (lon: number, lat: number) => sql<number>`(6371 * 2 * asin(sqrt(
  power(sin(radians(${items.foundLat} - ${lat}) / 2), 2) +
  cos(radians(${lat})) * cos(radians(${items.foundLat})) * power(sin(radians(${items.foundLon} - ${lon}) / 2), 2)
)))`;

export async function searchItems(f: SearchFilters) {
  const db = await getDb();
  const where: (SQL | undefined)[] = [
    eq(items.isDemo, !!f.demo),
    inArray(items.status, f.retornats ? PUBLIC_STATUSES : ACTIVE_STATUSES),
  ];
  const q = normalize(f.q ?? "");
  if (q) for (const word of q.split(" ").slice(0, 6)) where.push(ilike(items.searchText, `%${word}%`));
  if (f.categoria) where.push(eq(items.category, f.categoria));
  const near = f.near;
  const dist = near ? distanceKm(near.lon, near.lat) : null;
  if (near && dist) {
    where.push(
      or(
        sql`${dist} <= ${near.km}`,
        near.code ? and(isNull(items.foundLat), eq(items.municipalityCode, near.code)) : undefined,
      ),
    );
  } else if (f.municipi) where.push(eq(items.municipalityCode, f.municipi));
  else if (f.provincia) where.push(eq(items.provinceCode, f.provincia));
  if (f.des && /^\d{4}-\d{2}-\d{2}$/.test(f.des)) where.push(gte(items.foundOn, f.des));
  if (f.fins && /^\d{4}-\d{2}-\d{2}$/.test(f.fins)) where.push(lte(items.foundOn, f.fins));

  const page = Math.max(1, f.pagina ?? 1);
  const cond = and(...where);
  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ item: items, km: dist ?? sql<null>`null` })
      .from(items)
      .where(cond)
      .orderBy(...(dist ? [asc(dist)] : []), desc(items.foundOn), desc(items.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(items).where(cond),
  ]);
  return {
    items: rows.map((r) => ({ ...toPublic(r.item), km: r.km == null ? null : Number(r.km) })),
    total: n,
    page,
  };
}

export async function findRef(ref: string, demo = false) {
  const db = await getDb();
  const [row] = await db
    .select({ ref: items.ref })
    .from(items)
    .where(and(eq(items.ref, ref.toUpperCase()), eq(items.isDemo, demo), inArray(items.status, PUBLIC_STATUSES)));
  return row?.ref ?? null;
}

export async function countsByMunicipality(demo = false): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db
    .select({ code: items.municipalityCode, n: count() })
    .from(items)
    .where(and(eq(items.isDemo, demo), inArray(items.status, ACTIVE_STATUSES)))
    .groupBy(items.municipalityCode);
  return Object.fromEntries(rows.map((r) => [r.code, r.n]));
}

export async function publicStats(demo = false) {
  const db = await getDb();
  const [row] = await db
    .select({
      active: sql<number>`count(*) filter (where ${items.status} in ('custodiat','reclamat'))`.mapWith(Number),
      returned: sql<number>`count(*) filter (where ${items.status} = 'retornat')`.mapWith(Number),
      places: sql<number>`count(distinct ${items.municipalityCode}) filter (where ${items.status} in ('custodiat','reclamat'))`.mapWith(Number),
    })
    .from(items)
    .where(eq(items.isDemo, demo));
  return row;
}

export async function recentItems(limit = 8, demo = false) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(items)
    .where(and(eq(items.isDemo, demo), inArray(items.status, ACTIVE_STATUSES)))
    .orderBy(desc(items.createdAt))
    .limit(limit);
  return rows.map(toPublic);
}

export async function getPublicItem(ref: string, demo = false) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(items)
    .where(and(eq(items.ref, ref.toUpperCase()), eq(items.isDemo, demo), inArray(items.status, PUBLIC_STATUSES)));
  return row ? toPublic(row) : null;
}

export async function getItemByToken(token: string) {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const db = await getDb();
  const [row] = await db.select().from(items).where(eq(items.manageToken, token));
  return row ?? null;
}

export async function getClaims(itemId: number) {
  const db = await getDb();
  return db.select().from(claims).where(eq(claims.itemId, itemId)).orderBy(desc(claims.createdAt));
}

/* ---------- Administració ---------- */

export async function adminOverview(status?: string, demo?: boolean) {
  const db = await getDb();
  const [list, pendingClaims, support, totals] = await Promise.all([
    db
      .select()
      .from(items)
      .where(and(status ? eq(items.status, status) : undefined, demo === undefined ? undefined : eq(items.isDemo, demo)))
      .orderBy(desc(items.createdAt))
      .limit(200),
    db
      .select({
        id: claims.id,
        name: claims.name,
        email: claims.email,
        phone: claims.phone,
        proof: claims.proof,
        createdAt: claims.createdAt,
        status: claims.status,
        itemRef: items.ref,
        itemTitle: items.title,
        itemToken: items.manageToken,
        privateDetails: items.privateDetails,
      })
      .from(claims)
      .innerJoin(items, eq(items.id, claims.itemId))
      .where(eq(claims.status, "pendent"))
      .orderBy(desc(claims.createdAt))
      .limit(100),
    db.select().from(supportMessages).orderBy(desc(supportMessages.createdAt)).limit(100),
    db.select({ status: items.status, n: count() }).from(items).groupBy(items.status),
  ]);
  return {
    items: list,
    claims: pendingClaims,
    support,
    totals: Object.fromEntries(totals.map((t) => [t.status, t.n])) as Record<string, number>,
  };
}
