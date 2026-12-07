"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildGeo, loadTopo, type GeoData } from "@/lib/geo";
import { MUNICIPIS, PROVINCIES, municipi, provincia } from "@/lib/catalog";
import { useI18n } from "@/i18n/client";

const W = 760;
const H = 700;
type VB = [number, number, number, number];
const FULL: VB = [0, 0, W, H];


export function CatalunyaMap({ counts }: { counts: Record<string, number> }) {
  const router = useRouter();
  const { t, href } = useI18n();
  const m = t.map;
  const plural = t.objects;
  const [geo, setGeo] = useState<GeoData | null>(null);
  const [prov, setProv] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [vb, setVb] = useState<VB>(FULL);
  const vbRef = useRef<VB>(FULL);
  const raf = useRef<number>(0);

  useEffect(() => {
    let alive = true;
    loadTopo().then((t) => alive && setGeo(buildGeo(t, W, H)));
    return () => {
      alive = false;
    };
  }, []);

  // Animació del viewBox en fer zoom a una província
  useEffect(() => {
    if (!geo) return;
    let target: VB = FULL;
    if (prov) {
      const b = geo.provinces.find((p) => p.id === prov)!.bounds;
      const pad = 24;
      let w = b[1][0] - b[0][0] + pad * 2;
      let h = b[1][1] - b[0][1] + pad * 2;
      // mantenim la proporció del mapa
      if (w / h > W / H) h = (w * H) / W;
      else w = (h * W) / H;
      const cx = (b[0][0] + b[1][0]) / 2;
      const cy = (b[0][1] + b[1][1]) / 2;
      target = [cx - w / 2, cy - h / 2, w, h];
    }
    const from = vbRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 0 : 650;
    const t0 = performance.now();
    cancelAnimationFrame(raf.current);
    const step = (now: number) => {
      const t = dur === 0 ? 1 : Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const next = from.map((v, i) => v + (target[i] - v) * e) as VB;
      vbRef.current = next;
      setVb(next);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [prov, geo]);

  const k = vb[2] / W; // unitats SVG per píxel lògic

  const dots = useMemo(() => {
    if (!geo) return [];
    return Object.entries(counts)
      .map(([code, n]) => {
        const m = municipi(code);
        if (!m) return null;
        const p = geo.projection([m.x, m.y]);
        return p ? { code, n, x: p[0], y: p[1], prov: m.p } : null;
      })
      .filter((d): d is NonNullable<typeof d> => d !== null)
      .sort((a, b) => b.n - a.n);
  }, [geo, counts]);

  const provCount = useMemo(() => {
    const out: Record<string, number> = { "08": 0, "17": 0, "25": 0, "43": 0 };
    for (const [code, n] of Object.entries(counts)) out[code.slice(0, 2)] = (out[code.slice(0, 2)] ?? 0) + n;
    return out;
  }, [counts]);

  const total = Object.values(provCount).reduce((a, b) => a + b, 0);
  const top = dots.filter((d) => !prov || d.prov === prov).slice(0, 7);

  // Text de la franja d'informació
  let info: React.ReactNode = prov ? <>{m.hintMuni}</> : <>{m.hintProv}</>;
  if (hover) {
    if (hover.length === 2) {
      info = (
        <>
          <strong className="font-semibold text-paper">{provincia(hover)}</strong>
          <span className="text-signal">{m.toCollect(plural(provCount[hover] ?? 0))}</span>
        </>
      );
    } else {
      const n = counts[hover] ?? 0;
      info = (
        <>
          <strong className="font-semibold text-paper">{municipi(hover)?.n}</strong>
          <span className={n ? "text-signal" : ""}>{n ? m.toCollect(plural(n)) : m.none}</span>
        </>
      );
    }
  }

  const goMuni = (code: string) => router.push(href(`/cerca?municipi=${code}`));

  return (
    <div className="flex h-full flex-col bg-ink text-paper lg:flex-row">
      <div className="relative flex min-h-[360px] flex-1 flex-col border-b border-paper/15 lg:border-b-0 lg:border-r">
        {/* Capçalera del mapa: on som */}
        <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between gap-3 px-5 pt-4">
          <nav aria-label={m.level} className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setProv(null)}
              className={prov ? "text-paper/70 underline underline-offset-4 hover:text-paper" : "font-semibold"}
              aria-current={prov ? undefined : "page"}
            >
              {m.catalunya}
            </button>
            {prov && (
              <>
                <span aria-hidden className="text-paper/40">/</span>
                <span className="font-semibold" aria-current="page">{provincia(prov)}</span>
              </>
            )}
          </nav>
          {prov && (
            <button type="button" onClick={() => setProv(null)} className="btn btn-sm border-paper/40 bg-transparent text-paper hover:bg-paper hover:text-ink">
              {m.back}
            </button>
          )}
        </div>

        {!geo && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-paper/60">{m.loading}</div>
        )}

        {geo && (
          <svg
            viewBox={vb.join(" ")}
            className="min-h-[320px] w-full flex-1 pt-10 lg:min-h-0 lg:pt-0"
            role="group"
            aria-label={m.label}
            onMouseLeave={() => setHover(null)}
          >
            {/* Municipis: textura tècnica a la vista general, interactius dins una província */}
            <g>
              {geo.munis.map((m) => {
                const active = prov === m.prov;
                const dim = prov && !active;
                return (
                  <path
                    key={m.id}
                    d={m.d}
                    vectorEffect="non-scaling-stroke"
                    fill={active && hover === m.id ? "var(--color-signal)" : active ? "var(--color-ink-2)" : "transparent"}
                    fillOpacity={active && hover === m.id ? 0.28 : 1}
                    stroke="var(--color-paper)"
                    strokeOpacity={active ? 0.32 : dim ? 0.04 : 0.09}
                    strokeWidth={0.6}
                    style={{ cursor: active ? "pointer" : undefined, pointerEvents: active ? "auto" : "none" }}
                    onMouseEnter={active ? () => setHover(m.id) : undefined}
                    onClick={active ? () => goMuni(m.id) : undefined}
                  />
                );
              })}
            </g>

            {/* Províncies: clicables a la vista general */}
            {!prov &&
              geo.provinces.map((p) => (
                <path
                  key={p.id}
                  d={p.d}
                  role="button"
                  tabIndex={0}
                  aria-label={m.provAria(provincia(p.id), plural(provCount[p.id] ?? 0))}
                  fill={hover === p.id ? "var(--color-paper)" : "transparent"}
                  fillOpacity={hover === p.id ? 0.07 : 1}
                  className="cursor-pointer outline-none focus-visible:[fill:var(--color-paper)] focus-visible:[fill-opacity:0.1]"
                  onMouseEnter={() => setHover(p.id)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  onClick={() => {
                    setHover(null);
                    setProv(p.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHover(null);
                      setProv(p.id);
                    }
                  }}
                />
              ))}

            <path d={geo.provBorders} fill="none" stroke="var(--color-paper)" strokeOpacity={0.55} strokeWidth={1} vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <path d={geo.outline} fill="none" stroke="var(--color-paper)" strokeOpacity={0.9} strokeWidth={1.4} vectorEffect="non-scaling-stroke" pointerEvents="none" />

            {/* Objectes per recollir: quadrats groc senyal, mida segons quantitat */}
            <g pointerEvents="none">
              {dots.map((d) => {
                const s = (5 + Math.sqrt(d.n) * 4) * k;
                const dim = prov && d.prov !== prov;
                return (
                  <rect
                    key={d.code}
                    x={d.x - s / 2}
                    y={d.y - s / 2}
                    width={s}
                    height={s}
                    fill="var(--color-signal)"
                    opacity={dim ? 0.2 : hover === d.code ? 1 : 0.92}
                    stroke={hover === d.code ? "var(--color-paper)" : "var(--color-ink)"}
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </g>

            {/* Etiquetes de província a la vista general */}
            {!prov &&
              geo.provinces.map((p) => {
                const offset: Record<string, [number, number]> = { "08": [10, -20], "17": [0, 30], "25": [-10, 40], "43": [-30, 10] };
                const [ox, oy] = offset[p.id];
                return (
                  <g key={p.id} pointerEvents="none" transform={`translate(${p.c[0] + ox} ${p.c[1] + oy})`}>
                    <text className="fill-paper" fontSize={22} fontWeight={700} style={{ fontStretch: "72%" }} textAnchor="middle">
                      {provincia(p.id)}
                    </text>
                    <text className="fill-signal ref" fontSize={12} y={18} textAnchor="middle">
                      {provCount[p.id] ?? 0}
                    </text>
                  </g>
                );
              })}
          </svg>
        )}

        <p className="flex min-h-12 lg:absolute lg:bottom-0 lg:left-0 lg:right-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-paper/15 bg-ink/90 px-5 py-3 text-sm text-paper/70" aria-live="polite">
          {info}
        </p>
      </div>

      {/* Llista lateral: accessible i útil al mòbil */}
      <aside className="flex w-full flex-col p-5 lg:w-72">
        <h2 className="text-lg font-semibold condensed">
          {prov ? m.mostIn(provincia(prov)) : m.most}
        </h2>
        <p className="mt-1 text-sm text-paper/60">
          {prov ? m.toCollect(plural(provCount[prov] ?? 0)) : m.allCat(plural(total))}
        </p>
        <ol className="mt-4 divide-y divide-paper/15 border-y border-paper/15">
          {top.map((d) => (
            <li key={d.code}>
              <Link
                href={href(`/cerca?municipi=${d.code}`)}
                className="flex items-center justify-between gap-3 py-2.5 hover:text-signal"
                onMouseEnter={() => setHover(d.code)}
                onMouseLeave={() => setHover(null)}
              >
                <span className="truncate">{municipi(d.code)?.n}</span>
                <span className="ref text-sm text-signal">{d.n}</span>
              </Link>
            </li>
          ))}
          {top.length === 0 && <li className="py-3 text-sm text-paper/60">{m.noneHere}</li>}
        </ol>
        {!prov ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            {PROVINCIES.map((p) => (
              <button
                key={p.code}
                type="button"
                onClick={() => setProv(p.code)}
                className="border border-paper/30 px-3 py-2 text-left text-sm hover:border-signal hover:text-signal"
              >
                {p.name}
              </button>
            ))}
          </div>
        ) : (
          <Link href={href(`/cerca?provincia=${prov}`)} className="btn btn-signal mt-5">
            {m.seeAllIn(provincia(prov))}
          </Link>
        )}
        <p className="mt-auto pt-6 text-xs text-paper/45">
          {m.legend(MUNICIPIS.length)}
        </p>
      </aside>
    </div>
  );
}
