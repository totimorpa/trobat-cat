"use client";

import { feature, merge, mesh } from "topojson-client";
import { geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, MultiPolygon, Geometry } from "geojson";

export type MuniFeature = Feature<Geometry, { n: string }> & { id: string };

export type GeoData = {
  munis: { id: string; d: string; name: string; prov: string; bounds: [[number, number], [number, number]] }[];
  provinces: { id: string; d: string; bounds: [[number, number], [number, number]]; c: [number, number] }[];
  provBorders: string;
  outline: string;
  projection: GeoProjection;
};

let cache: Promise<Topology> | null = null;
export function loadTopo() {
  if (!cache) cache = fetch("/geo/catalunya.topo.json").then((r) => r.json());
  return cache;
}

export function buildGeo(topo: Topology, width: number, height: number, pad = 18): GeoData {
  const obj = topo.objects.m as GeometryCollection<{ n: string }>;
  const fc = feature(topo, obj) as FeatureCollection<Geometry, { n: string }>;
  const projection = geoMercator().fitExtent(
    [
      [pad, pad],
      [width - pad, height - pad],
    ],
    fc,
  );
  const path = geoPath(projection);

  const munis = fc.features.map((f) => ({
    id: String(f.id),
    d: path(f) ?? "",
    name: f.properties.n,
    prov: String(f.id).slice(0, 2),
    bounds: path.bounds(f),
  }));

  const provinces = ["08", "17", "25", "43"].map((code) => {
    const geom = merge(
      topo,
      obj.geometries.filter((g) => String(g.id).startsWith(code)) as never,
    ) as MultiPolygon;
    const f: Feature = { type: "Feature", properties: {}, geometry: geom };
    return { id: code, d: path(f) ?? "", bounds: path.bounds(f), c: path.centroid(f) };
  });

  const provBorders =
    path(mesh(topo, obj as never, (a, b) => a !== b && String(a.id).slice(0, 2) !== String(b.id).slice(0, 2))) ?? "";
  const outline = path(mesh(topo, obj as never, (a, b) => a === b)) ?? "";

  return { munis, provinces, provBorders, outline, projection };
}
