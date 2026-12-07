/**
 * Extreu Catalunya (4 províncies, 947 municipis) de l'atles d'Espanya d'es-atlas
 * i genera dos fitxers petits per a l'app:
 *   - src/data/catalunya.topo.json  → geometria simplificada per al mapa
 *   - src/data/municipis.json       → llista de municipis (codi INE, nom, província, centroide)
 *
 * Execució: npm run geo
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { feature } from "topojson-client";
import { topology } from "topojson-server";
import { presimplify, simplify, quantile } from "topojson-simplify";
import { geoCentroid, geoContains } from "d3-geo";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";

const require = createRequire(import.meta.url);
const src = JSON.parse(
  readFileSync(require.resolve("es-atlas/es/municipalities.json"), "utf8"),
) as Topology;

const CAT = new Set(["08", "17", "25", "43"]);
const PROV: Record<string, string> = {
  "08": "Barcelona",
  "17": "Girona",
  "25": "Lleida",
  "43": "Tarragona",
};

const all = feature(
  src,
  src.objects.municipalities as GeometryCollection,
) as FeatureCollection<Geometry, { name: string }>;

const muni = all.features.filter((f) => CAT.has(String(f.id).slice(0, 2)));

// Nom en català quan l'atles dóna "Català/Castellà"
const cleanName = (n: string) => n.split("/")[0].trim();

const features: Feature[] = muni.map((f) => ({
  type: "Feature",
  id: String(f.id),
  properties: { n: cleanName(f.properties.name) },
  geometry: f.geometry,
}));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let topo: any = topology({ m: { type: "FeatureCollection", features } as any }, 1e4);
topo = presimplify(topo);
topo = simplify(topo, quantile(topo, 0.35));
// presimplify afegeix un pes a cada punt: el treiem per reduir mida
topo.arcs = topo.arcs.map((arc: number[][]) => arc.map((pt) => [pt[0], pt[1]]));

const outDir = path.join(process.cwd(), "src", "data");
mkdirSync(outDir, { recursive: true });
const geoDir = path.join(process.cwd(), "public", "geo");
mkdirSync(geoDir, { recursive: true });
writeFileSync(path.join(geoDir, "catalunya.topo.json"), JSON.stringify(topo));

const list = muni
  .map((f) => {
    let [lon, lat] = geoCentroid(f);
    // Si el centroide cau fora (municipis amb forma rara), agafem un punt de la geometria
    if (!geoContains(f, [lon, lat])) {
      const g = f.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon;
      const ring = g.type === "Polygon" ? g.coordinates[0] : g.coordinates[0][0];
      const xs = ring.map((p) => p[0]).sort((a, b) => a - b);
      const ys = ring.map((p) => p[1]).sort((a, b) => a - b);
      lon = xs[Math.floor(xs.length / 2)];
      lat = ys[Math.floor(ys.length / 2)];
    }
    const code = String(f.id);
    return {
      c: code,
      n: cleanName(f.properties.name),
      p: code.slice(0, 2),
      x: Math.round(lon * 1e4) / 1e4,
      y: Math.round(lat * 1e4) / 1e4,
    };
  })
  .sort((a, b) => a.n.localeCompare(b.n, "ca"));

writeFileSync(path.join(outDir, "municipis.json"), JSON.stringify(list));
writeFileSync(path.join(outDir, "provincies.json"), JSON.stringify(PROV));

const size = (f: string) =>
  (readFileSync(path.join(outDir, f)).length / 1024).toFixed(0) + " KB";
console.log(
  `${list.length} municipis · topo ${(readFileSync(path.join(geoDir, "catalunya.topo.json")).length / 1024).toFixed(0) + " KB"} · llista ${size("municipis.json")}`,
);
