import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";

export type Word = { w: string; s: number; e: number };
type Chunk = { words: Word[]; s: number; e: number };

/** Agrupa paraules en línies curtes (≤ 42 caràcters), tallant també a la puntuació. */
export function chunk(words: Word[], max = 42): Chunk[] {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    const len = cur.map((x) => x.w).join(" ").length;
    if (cur.length && len + w.w.length + 1 > max) flush();
    cur.push(w);
    if (/[.?!:]$/.test(w.w) && cur.join(" ").length > 12) flush();
  }
  flush();
  return out;
}

export function Captions({ segments }: { segments: { from: number; words: Word[] }[] }) {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let active: Chunk | null = null;
  let segStart = 0;
  for (const seg of segments) {
    const chunks = chunk(seg.words);
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      const s = seg.from + c.s;
      const next = chunks[i + 1] ? seg.from + chunks[i + 1].s : seg.from + c.e + 0.35;
      if (t >= s - 0.05 && t < next) {
        active = c;
        segStart = seg.from;
      }
    }
  }
  if (!active) return null;
  const local = t - segStart;
  const appear = interpolate(local, [active.s - 0.05, active.s + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          background: C.ink,
          border: `2px solid ${C.ink}`,
          padding: "12px 26px 14px",
          fontFamily: "Archivo",
          fontWeight: 600,
          fontStretch: "88%",
          fontSize: 44,
          lineHeight: 1.15,
          color: C.paper,
          opacity: appear,
          transform: `translateY(${(1 - appear) * 10}px)`,
          boxShadow: `8px 8px 0 ${C.signal}`,
        }}
      >
        {active.words.map((w, i) => {
          const on = local >= w.s && local < w.e + 0.08;
          const past = local >= w.e;
          return (
            <span key={i} style={{ color: on ? C.signal : past ? C.paper : "rgba(243,244,241,0.55)" }}>
              {w.w}
              {i < active!.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}
