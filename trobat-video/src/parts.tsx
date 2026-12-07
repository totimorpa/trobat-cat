import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import geo from "./data/catalunya.json";
import { C, display, mono } from "./theme";

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Entrada: 0→1 amb corba suau a partir de `at` (fotogrames). */
export function useIn(at = 0, dur = 18) {
  const f = useCurrentFrame();
  return interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
}

export function Grid({ color = "rgba(243,244,241,0.06)", size = 48 }: { color?: string; size?: number }) {
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
      }}
    />
  );
}

export function LogoMark({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size}>
      <path d="M2 6h20l8 8v12H2z" fill={C.signal} />
      <rect x="21.5" y="16.5" width="4" height="4" fill={C.ink} />
      <path d="M6 13h10M6 18h7" stroke={C.ink} strokeWidth="2" />
    </svg>
  );
}

export function Wordmark({ size = 120, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.22 }}>
      <LogoMark size={size * 1.05} />
      <span style={{ ...display, fontStretch: "70%", fontWeight: 780, fontSize: size, color: dark ? C.paper : C.ink }}>
        trobat<span style={{ color: dark ? "rgba(243,244,241,0.45)" : C.muted }}>.cat</span>
      </span>
    </div>
  );
}

/** Mapa de Catalunya que es dibuixa sol. */
export function CatMap({
  draw,
  provincesFill = 0,
  muniOpacity = 0.08,
  points = [],
  pointsIn = 0,
  size = 900,
  stroke = C.paper,
}: {
  draw: number;
  provincesFill?: number;
  muniOpacity?: number;
  points?: string[];
  pointsIn?: number;
  size?: number;
  stroke?: string;
}) {
  const pts = geo.points as unknown as Record<string, [number, number]>;
  return (
    <svg viewBox={`0 0 ${geo.size} ${geo.size}`} width={size} height={size}>
      {geo.provinces.map((d, i) => (
        <path key={i} d={d} fill={C.ink2} opacity={provincesFill} />
      ))}
      <path d={geo.munis} fill="none" stroke={stroke} strokeOpacity={muniOpacity} strokeWidth={0.8} />
      <path d={geo.borders} fill="none" stroke={stroke} strokeOpacity={0.5 * draw} strokeWidth={1.4} />
      <path
        d={geo.outline}
        fill="none"
        stroke={stroke}
        strokeWidth={2.2}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - draw}
      />
      {points.map((n, i) => {
        const p = pts[n];
        if (!p) return null;
        const k = Math.max(0, Math.min(1, pointsIn * points.length - i));
        const s = 16 * k;
        return <rect key={n} x={p[0] - s / 2} y={p[1] - s / 2} width={s} height={s} fill={C.signal} stroke={C.ink} strokeWidth={2} />;
      })}
    </svg>
  );
}

/** Marc de navegador recte amb un clip de pantalla a dins. */
export function BrowserClip({
  src,
  startFrom = 0,
  playbackRate = 1,
  width = 1500,
  url = "trobat.cat",
  zoom = 1,
  origin = "50% 50%",
}: {
  src: string;
  startFrom?: number;
  playbackRate?: number;
  width?: number;
  url?: string;
  zoom?: number;
  origin?: string;
}) {
  const h = (width * 900) / 1440;
  return (
    <div style={{ width, border: `2px solid ${C.ink}`, background: C.paper, boxShadow: `18px 18px 0 ${C.signal}` }}>
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 14, padding: "0 16px", background: C.ink, color: C.paper }}>
        <div style={{ display: "flex", gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 12, height: 12, background: "rgba(243,244,241,0.3)" }} />
          ))}
        </div>
        <div style={{ ...mono, fontSize: 15, padding: "5px 14px", background: C.ink2, color: "rgba(243,244,241,0.85)", flex: 1, maxWidth: 520 }}>
          {url}
        </div>
      </div>
      <div style={{ width, height: h, overflow: "hidden", position: "relative" }}>
        <div style={{ width: "100%", height: "100%", transform: `scale(${zoom})`, transformOrigin: origin }}>
          <OffthreadVideo
            src={staticFile(src)}
            startFrom={startFrom}
            playbackRate={playbackRate}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </div>
  );
}

/** Etiqueta de secció en forma de tag (cantonada tallada). */
export function StepTag({ n, label, at = 0 }: { n: string; label: string; at?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 18, stiffness: 140 } });
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 18,
        background: C.signal,
        color: C.ink,
        padding: "14px 30px 14px 20px",
        clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%)",
        transform: `translateX(${(1 - s) * -60}px)`,
        opacity: s,
      }}
    >
      <span style={{ ...mono, fontSize: 22 }}>{n}</span>
      <span style={{ ...display, fontSize: 44 }}>{label}</span>
    </div>
  );
}
