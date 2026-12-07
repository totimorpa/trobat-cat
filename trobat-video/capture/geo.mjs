// Genera camins SVG de Catalunya (contorn, províncies, municipis) per a les animacions del vídeo
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(new URL("../../trobat/package.json", import.meta.url));
const { feature, merge, mesh } = require("topojson-client");
const { geoMercator, geoPath } = require("d3-geo");
const topo = JSON.parse(readFileSync("../trobat/public/geo/catalunya.topo.json", "utf8"));
const munis = JSON.parse(readFileSync("../trobat/src/data/municipis.json", "utf8"));
const obj = topo.objects.m;
const fc = feature(topo, obj);
const S = 1000;
const proj = geoMercator().fitExtent([[20, 20], [S - 20, S - 20]], fc);
const p = geoPath(proj);
const provinces = ["08", "17", "25", "43"].map((c) => p({ type: "Feature", geometry: merge(topo, obj.geometries.filter((g) => String(g.id).startsWith(c))) }));
const out = {
  size: S,
  outline: p(mesh(topo, obj, (a, b) => a === b)),
  borders: p(mesh(topo, obj, (a, b) => a !== b && String(a.id).slice(0, 2) !== String(b.id).slice(0, 2))),
  munis: p(mesh(topo, obj, (a, b) => a !== b)),
  provinces,
  points: Object.fromEntries(
    ["Barcelona", "Girona", "Lleida", "Tarragona", "Reus", "Sabadell", "Terrassa", "Figueres", "Vic", "Manresa", "Tortosa", "Mataró", "Olot", "Vielha e Mijaran", "La Seu d'Urgell", "Sitges", "Blanes", "Puigcerdà", "Cambrils", "Badalona", "Igualada", "Balaguer", "Amposta", "Cadaqués"]
      .map((n) => munis.find((m) => m.n === n)).filter(Boolean).map((m) => [m.n, proj([m.x, m.y]).map((v) => Math.round(v * 10) / 10)]),
  ),
};
writeFileSync("src/data/catalunya.json", JSON.stringify(out));
console.log("ok", Object.keys(out.points).length, "punts", (JSON.stringify(out).length / 1024).toFixed(0), "KB");
