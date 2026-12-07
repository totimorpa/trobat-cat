import municipisRaw from "@/data/municipis.json";
import { LOCALE, getDict, type Lang } from "@/i18n/dict";

export type Municipi = { c: string; n: string; p: string; x: number; y: number };
export const MUNICIPIS = municipisRaw as Municipi[];
const byCode = new Map(MUNICIPIS.map((m) => [m.c, m]));
export const municipi = (code: string) => byCode.get(code);

export const PROVINCIES = [
  { code: "08", name: "Barcelona" },
  { code: "17", name: "Girona" },
  { code: "25", name: "Lleida" },
  { code: "43", name: "Tarragona" },
] as const;
export const provincia = (code: string) => PROVINCIES.find((p) => p.code === code)?.name ?? "";

export const CATEGORY_IDS = ["documentacio", "cartera", "mobil", "electronica", "claus", "bosses", "roba", "joies", "ulleres", "altres"] as const;
export const categoryLabel = (id: string, lang: Lang = "ca") => getDict(lang).cat[id] ?? getDict(lang).cat.altres;

export const CUSTODY_IDS = ["oficina", "policia", "transport", "establiment", "particular"] as const;
export const custodyLabel = (id: string, lang: Lang = "ca") => getDict(lang).custody[id] ?? getDict(lang).custody.particular;

export const STATUS_TONE: Record<string, "open" | "claimed" | "done" | "hidden"> = {
  custodiat: "open",
  reclamat: "claimed",
  retornat: "done",
  amagat: "hidden",
};
export const STATUS_IDS = Object.keys(STATUS_TONE);
export const PUBLIC_STATUSES = ["custodiat", "reclamat", "retornat"];
export const ACTIVE_STATUSES = ["custodiat", "reclamat"];

/** Minúscules i sense accents, per cercar "camera" i trobar "càmera". */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[·]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatDate(d: string | Date, lang: Lang = "ca", opts: Intl.DateTimeFormatOptions = {}) {
  const date = typeof d === "string" ? new Date(d + (d.length === 10 ? "T12:00:00" : "")) : d;
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", ...opts }).format(date);
}

export function daysAgo(d: string, lang: Lang = "ca") {
  const t = getDict(lang).time;
  const ms = Date.now() - new Date(d + "T12:00:00").getTime();
  const days = Math.max(0, Math.round(ms / 86400000));
  if (days === 0) return t.today;
  if (days === 1) return t.yesterday;
  if (days < 30) return t.days(days);
  const months = Math.round(days / 30);
  return months === 1 ? t.month : t.months(months);
}

/** Enllaç a Google Maps: amb coordenades si en tenim, si no per adreça. */
export function mapsUrl(opts: { lat?: number | null; lon?: number | null; address: string; muni: string }) {
  if (opts.lat != null && opts.lon != null) {
    return `https://www.google.com/maps/search/?api=1&query=${opts.lat},${opts.lon}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${opts.address}, ${opts.muni}`)}`;
}

/** Distància en km entre dos punts. */
export function haversine(a: [number, number], b: [number, number]) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
