"use client";

import { useEffect, useState } from "react";
import { buildGeo, loadTopo, type GeoData } from "@/lib/geo";
import { municipi } from "@/lib/catalog";

const W = 320;
const H = 295;

/** Localitzador petit: Catalunya amb el municipi marcat. */
export function MiniMap({ code, point, label }: { code: string; point?: [number, number] | null; label: string }) {
  const [geo, setGeo] = useState<GeoData | null>(null);
  useEffect(() => {
    let alive = true;
    loadTopo().then((t) => alive && setGeo(buildGeo(t, W, H, 10)));
    return () => {
      alive = false;
    };
  }, []);
  const m = municipi(code);
  const muni = geo?.munis.find((x) => x.id === code);
  const p = geo && m ? geo.projection(point ?? [m.x, m.y]) : null;

  return (
    <div className="aspect-[320/295] w-full bg-ink">
      {geo && (
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={label}>
          {geo.provinces.map((pr) => (
            <path
              key={pr.id}
              d={pr.d}
              fill={pr.id === code.slice(0, 2) ? "var(--color-ink-3)" : "transparent"}
            />
          ))}
          {muni && <path d={muni.d} fill="var(--color-signal)" fillOpacity={0.35} />}
          <path d={geo.provBorders} fill="none" stroke="var(--color-paper)" strokeOpacity={0.45} strokeWidth={0.8} />
          <path d={geo.outline} fill="none" stroke="var(--color-paper)" strokeOpacity={0.9} strokeWidth={1} />
          {p && (
            <>
              <line x1={p[0]} x2={p[0]} y1={0} y2={H} stroke="var(--color-signal)" strokeOpacity={0.5} strokeWidth={0.75} />
              <line y1={p[1]} y2={p[1]} x1={0} x2={W} stroke="var(--color-signal)" strokeOpacity={0.5} strokeWidth={0.75} />
              <rect x={p[0] - 5} y={p[1] - 5} width={10} height={10} fill="var(--color-signal)" stroke="var(--color-ink)" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}
