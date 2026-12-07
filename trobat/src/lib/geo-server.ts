import "server-only";
import { feature } from "topojson-client";
import { geoBounds, geoContains } from "d3-geo";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import topoJson from "../../public/geo/catalunya.topo.json";

type F = { code: string; f: Feature<Geometry>; b: [[number, number], [number, number]] };
let index: F[] | null = null;

function build() {
  const topo = topoJson as unknown as Topology;
  const fc = feature(topo, topo.objects.m as GeometryCollection) as FeatureCollection<Geometry>;
  return fc.features.map((f) => ({ code: String(f.id), f, b: geoBounds(f) as [[number, number], [number, number]] }));
}

/** Codi INE del municipi que conté el punt (o null si és fora de Catalunya). */
export function municipalityAt(lon: number, lat: number): string | null {
  index ??= build();
  for (const m of index) {
    if (lon < m.b[0][0] || lon > m.b[1][0] || lat < m.b[0][1] || lat > m.b[1][1]) continue;
    if (geoContains(m.f, [lon, lat])) return m.code;
  }
  return null;
}
