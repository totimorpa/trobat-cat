import { municipalityAt } from "@/lib/geo-server";
import { MUNICIPIS, municipi, normalize, provincia } from "@/lib/catalog";

/**
 * Cerca d'adreces i llocs a Catalunya (autocompletat) amb Photon, el geocodificador obert
 * d'OpenStreetMap. Amb ?q= busca; amb ?lat=&lon= fa la cerca inversa.
 * Cada resultat porta el municipi (codi INE) calculat amb el mapa oficial de municipis.
 */
const PHOTON = process.env.PHOTON_URL ?? "https://photon.komoot.io";
const BBOX = "0.15,40.5,3.35,42.9";

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: Record<string, string | undefined>;
};

export type Place = { label: string; detail: string; lat: number; lon: number; code: string; muni: string };

function toPlace(f: PhotonFeature): Place | null {
  const [lon, lat] = f.geometry.coordinates;
  const code = municipalityAt(lon, lat);
  if (!code) return null;
  const p = f.properties;
  const street = [p.street, p.housenumber].filter(Boolean).join(", ");
  const name = p.name && p.name !== p.street ? p.name : "";
  const label = name || street || p.district || p.city || municipi(code)?.n || "";
  const muniName = municipi(code)?.n ?? "";
  const detail = [name ? street : "", p.district && p.district !== label ? p.district : "", muniName]
    .filter(Boolean)
    .join(", ");
  return { label, detail, lat, lon, code, muni: muniName };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const lang = url.searchParams.get("lang") === "en" ? "en" : "default";

  let api: string;
  if (q.length >= 2) {
    api = `${PHOTON}/api/?q=${encodeURIComponent(q)}&limit=10&lang=${lang}&bbox=${BBOX}`;
  } else if (Number.isFinite(lat) && Number.isFinite(lon)) {
    api = `${PHOTON}/reverse?lat=${lat}&lon=${lon}&limit=1&lang=${lang}`;
  } else {
    return Response.json({ places: [] });
  }

  // Alternativa local si el geocodificador no respon: municipis pel nom
  const localMunis = (): Place[] => {
    const nq = normalize(q);
    const direct = MUNICIPIS.filter((m) => normalize(m.n).includes(nq));
    // «Plaça del Mercadal, Reus» → Reus: municipis que apareixen dins del text
    const inside = direct.length
      ? []
      : MUNICIPIS.filter((m) => m.n.length > 2 && new RegExp(`(^|[\\s,])${normalize(m.n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[\\s,])`).test(nq)).sort((a, b) => b.n.length - a.n.length);
    return (direct.length ? direct : inside)
      .sort((a, b) => Number(!normalize(a.n).startsWith(nq)) - Number(!normalize(b.n).startsWith(nq)))
      .slice(0, 6)
      .map((m) => ({ label: m.n, detail: provincia(m.p), lat: m.y, lon: m.x, code: m.c, muni: m.n }));
  };

  const call = async () => {
    const res = await fetch(api, {
      headers: { "User-Agent": "trobat.cat (https://trobat.cat)" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as { features: PhotonFeature[] };
  };

  try {
    const data = await call().catch(() => call());
    const seen = new Set<string>();
    // Els municipis que comencen pel text, primer (són el que la gent sol voler dir)
    const nq = normalize(q);
    const munis = q
      ? localMunis().filter((m) => normalize(m.label).startsWith(nq)).slice(0, 2)
      : [];
    const places = [...munis.map((m) => ({ f: null as PhotonFeature | null, p: m })), ...data.features.map((f) => ({ f, p: null as Place | null }))]
      .map((x) => x.p ?? toPlace(x.f!))
      .filter((p): p is Place => !!p)
      .filter((p) => {
        const k = `${p.label}|${p.muni}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 6);

    // Si la cerca inversa no troba cap adreça, almenys tornem el municipi
    if (!places.length && !q && Number.isFinite(lat)) {
      const code = municipalityAt(lon, lat);
      if (code) places.push({ label: municipi(code)!.n, detail: "", lat, lon, code, muni: municipi(code)!.n });
    }
    return Response.json({ places }, { headers: { "Cache-Control": "public, s-maxage=86400, max-age=3600" } });
  } catch {
    if (q) return Response.json({ places: localMunis(), fallback: true });
    const code = Number.isFinite(lat) ? municipalityAt(lon, lat) : null;
    const m = code ? municipi(code) : null;
    return Response.json({ places: m ? [{ label: m.n, detail: provincia(m.p), lat, lon, code, muni: m.n }] : [] });
  }
}
