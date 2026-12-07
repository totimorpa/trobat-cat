import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserClip, CatMap, Grid, LogoMark, StepTag, Wordmark, ease, useIn } from "../parts";
import { C, display, mono } from "../theme";
import { EXPLAINER, type Lang } from "../texts";
import clipInfo from "../data/clips.json";

type P = { dur: number; lang: Lang };
const clipDur = (lang: Lang, name: string) => (clipInfo as Record<string, number>)[`${lang}/${name}`] ?? 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* 1 · On ho vas a buscar? */
export function Intro({ dur, lang }: P) {
  const f = useCurrentFrame();
  const T = EXPLAINER[lang];
  const draw = interpolate(f, [0, dur * 0.45], [0, 1], { ...clamp, easing: ease });
  const lines = T.intro;
  const at = (i: number) => Math.round(dur * (0.04 + i * 0.2));
  const qAt = Math.round(dur * 0.72);
  const q = useIn(qAt, 14);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid />
      <div style={{ position: "absolute", right: 80, top: 90, opacity: 0.95 }}>
        <CatMap draw={draw} points={lines.map((l) => l[2])} pointsIn={interpolate(f, [at(0), at(2) + 10], [0, 1], clamp)} size={900} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 210, display: "flex", flexDirection: "column", gap: 34 }}>
        {lines.map(([a, b], i) => {
          const k = interpolate(f, [at(i), at(i) + 14], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={a} style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
              <div style={{ ...display, fontSize: 92, color: C.paper }}>{a}</div>
              <div style={{ ...display, fontSize: 92, color: "rgba(243,244,241,0.5)" }}>{b}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 820,
          background: C.signal,
          color: C.ink,
          padding: "16px 34px",
          ...display,
          fontSize: 74,
          clipPath: `polygon(0 0, ${q * 100}% 0, ${q * 100}% 100%, 0 100%)`,
        }}
      >
        {T.question}
      </div>
    </AbsoluteFill>
  );
}

/* 2 · Cadascú pel seu compte */
const CODES = ["OAC-01", "MOS-07", "REN-32", "AER-04", "TMB-11"];
export function Problem({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const SILOS = T.silos.map((n, i) => [n, CODES[i]]);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const countAt = Math.round(dur * 0.45);
  const n = Math.round(interpolate(f, [countAt, countAt + 40], [0, 20000], { ...clamp, easing: ease }));
  const label = useIn(countAt + 20, 16);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" />
      <div style={{ position: "absolute", left: 120, top: 120, ...display, fontSize: 70, color: C.ink, opacity: useIn(0, 14) }}>
        {T.problem}
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 280, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 28 }}>
        {SILOS.map(([name, code], i) => {
          const s = spring({ frame: f - 6 - i * 5, fps, config: { damping: 16 } });
          const shake = Math.sin((f - i * 7) / 5) * 2;
          return (
            <div
              key={name}
              style={{
                border: `2px solid ${C.ink}`,
                background: "#fff",
                height: 230,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `translateY(${(1 - s) * 80 + shake}px)`,
                opacity: s,
              }}
            >
              <span style={{ ...mono, fontSize: 18, color: C.muted }}>{code}</span>
              <div>
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.6">
                  <path d="M5 11h14v10H5zM8 11V7h8v4" />
                </svg>
                <div style={{ ...display, fontSize: 46, color: C.ink, marginTop: 12 }}>{name}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 120, top: 600, display: "flex", alignItems: "flex-end", gap: 40 }}>
        <div style={{ ...display, fontSize: 230, color: C.ink, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString(T.locale)}</div>
        <div style={{ ...display, fontSize: 52, color: C.ink, maxWidth: 640, paddingBottom: 30, opacity: label, lineHeight: 1.05 }}>
          {T.counterLabel}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* 3 · Un sol registre */
export function Solution({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 90 } });
  const sub = useIn(Math.round(dur * 0.3), 16);
  const allPoints = ["Barcelona", "Girona", "Lleida", "Tarragona", "Reus", "Sabadell", "Terrassa", "Figueres", "Vic", "Manresa", "Tortosa", "Mataró", "Olot", "Vielha e Mijaran", "La Seu d'Urgell", "Sitges", "Blanes", "Puigcerdà", "Cambrils", "Badalona", "Igualada", "Balaguer", "Amposta", "Cadaqués"];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid />
      <div style={{ position: "absolute", right: 60, top: 60, opacity: 0.9 }}>
        <CatMap draw={1} provincesFill={0.6} muniOpacity={0.1} points={allPoints} pointsIn={interpolate(f, [8, dur * 0.8], [0, 1], clamp)} size={960} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 330, transform: `scale(${0.7 + 0.3 * s})`, transformOrigin: "left center", opacity: s }}>
        <Wordmark size={150} />
      </div>
      <div style={{ position: "absolute", left: 124, top: 560, ...display, fontSize: 66, color: C.paper, maxWidth: 820, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, lineHeight: 1.02 }}>
        {T.solution}
      </div>
      <div style={{ position: "absolute", left: 124, top: 740, ...mono, fontSize: 22, color: C.signal, opacity: sub }}>
        {T.solutionStat}
      </div>
    </AbsoluteFill>
  );
}

/* 4 · Busca: mapa i cercador */
export function Search({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const f = useCurrentFrame();
  const half = Math.round(dur * 0.55);
  // clip del mapa (1–17 s) en la primera meitat, cercador (0–9 s) en la segona
  const mapRate = Math.min(2.4, Math.max(1, (clipDur(lang, "mapa") - 2) / (half / 30)));
  const searchRate = Math.min(2.2, Math.max(1, 9 / ((dur - half) / 30)));
  const z = interpolate(f, [0, dur], [1, 1.04], clamp);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" />
      <div style={{ position: "absolute", left: 70, top: 60 }}>
        <StepTag n="01" label={T.searchTag} />
      </div>
      <div style={{ position: "absolute", left: 380, top: 150, transform: `scale(${z})`, transformOrigin: "50% 40%" }}>
        <Sequence durationInFrames={half} layout="none">
          <BrowserClip src={`clips/${lang}/mapa.mp4`} startFrom={30} playbackRate={mapRate} width={1340} url="trobat.cat" />
        </Sequence>
        <Sequence from={half} layout="none">
          <BrowserClip src={`clips/${lang}/cerca.mp4`} startFrom={0} playbackRate={searchRate} width={1340} url="trobat.cat/cerca" />
        </Sequence>
      </div>
      <SideNote
        at={6}
        items={f < half ? T.searchNotesA : T.searchNotesB}
        key={f < half ? "a" : "b"}
      />
    </AbsoluteFill>
  );
}

function SideNote({ items, at = 0 }: { items: string[]; at?: number }) {
  return (
    <div style={{ position: "absolute", left: 70, top: 220, width: 230, display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((t, i) => (
        <NoteItem key={t} text={t} at={at + i * 18} n={i + 1} />
      ))}
    </div>
  );
}
function NoteItem({ text, at, n }: { text: string; at: number; n: number }) {
  const k = useIn(at, 14);
  return (
    <div style={{ opacity: k, transform: `translateX(${(1 - k) * -20}px)`, borderTop: `3px solid ${C.ink}`, paddingTop: 10 }}>
      <div style={{ ...mono, fontSize: 16, color: C.muted }}>{String(n).padStart(2, "0")}</div>
      <div style={{ ...display, fontSize: 38, color: C.ink, lineHeight: 1.02, marginTop: 4 }}>{text}</div>
    </div>
  );
}

/* 5 · Proves */
export function Proof({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const PROOFS = T.proofs;
  const f = useCurrentFrame();
  const rate = Math.min(1.6, Math.max(0.7, 9 / (dur / 30)));
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" />
      <div style={{ position: "absolute", left: 70, top: 60 }}>
        <StepTag n="02" label={T.proofTag} />
      </div>
      <div style={{ position: "absolute", left: 70, top: 190 }}>
        <BrowserClip src={`clips/${lang}/cerca.mp4`} startFrom={9 * 30} playbackRate={rate} width={1120} url="trobat.cat/objecte/TRB-…" />
      </div>
      <div style={{ position: "absolute", left: 1270, top: 200, width: 580, display: "flex", flexDirection: "column", gap: 0 }}>
        <div style={{ ...display, fontSize: 52, color: C.ink, marginBottom: 26, opacity: useIn(4, 14) }}>{T.proofTitle}</div>
        {PROOFS.map((p, i) => {
          const at = Math.round(dur * 0.18) + i * 16;
          const k = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 0", borderTop: `2px solid ${C.ink}`, opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
              <svg width="34" height="34" viewBox="0 0 24 24">
                <rect x="1" y="1" width="22" height="22" fill={C.ink} />
                <path d="M6 12.5l4 4 8-9" fill="none" stroke={C.signal} strokeWidth="2.6" strokeDasharray="20" strokeDashoffset={20 - 20 * Math.min(1, k * 1.4)} />
              </svg>
              <span style={{ ...display, fontStretch: "80%", fontSize: 40, color: C.ink, fontWeight: 650 }}>{p}</span>
            </div>
          );
        })}
        <SupportBox at={Math.round(dur * 0.66)} title={T.noProofTitle} text={T.noProofText} />
      </div>
    </AbsoluteFill>
  );
}
function SupportBox({ at, title, text }: { at: number; title: string; text: string }) {
  const k = useIn(at, 14);
  return (
    <div style={{ marginTop: 30, background: C.signal, padding: "24px 28px", opacity: k, transform: `translateY(${(1 - k) * 20}px)`, clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%)" }}>
      <div style={{ ...display, fontSize: 42, color: C.ink }}>{title}</div>
      <div style={{ fontFamily: "Archivo", fontSize: 28, color: C.ink, marginTop: 8 }}>{text}</div>
    </div>
  );
}

/* 6 · Registra una troballa */
export function Report({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const REPORT_STEPS = T.reportSteps;
  const f = useCurrentFrame();
  const clipSec = clipDur(lang, "reportar") - 0.5;
  const rate = clipSec / (dur / 30);
  const progress = interpolate(f, [0, dur], [0, 1], clamp);
  // moments aproximats de cada pas dins del clip (en proporció)
  const marks = [0.0, 0.32, 0.52, 0.85];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid />
      <div style={{ position: "absolute", left: 70, top: 60 }}>
        <StepTag n="03" label={T.reportTag} />
      </div>
      <div style={{ position: "absolute", left: 480, top: 165 }}>
        <BrowserClip src={`clips/${lang}/reportar.mp4`} startFrom={0} playbackRate={rate} width={1320} url="trobat.cat/reportar" />
      </div>
      <div style={{ position: "absolute", left: 70, top: 230, width: 330 }}>
        {REPORT_STEPS.map((s, i) => {
          const on = progress >= marks[i];
          const cur = on && (i === REPORT_STEPS.length - 1 || progress < marks[i + 1]);
          return (
            <div key={s} style={{ display: "flex", gap: 18, alignItems: "baseline", padding: "18px 16px", background: cur ? C.signal : "transparent", color: cur ? C.ink : on ? C.paper : "rgba(243,244,241,0.35)", borderTop: "1px solid rgba(243,244,241,0.2)" }}>
              <span style={{ ...mono, fontSize: 18 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ ...display, fontSize: 40 }}>{s}</span>
            </div>
          );
        })}
        <div style={{ ...mono, fontSize: 18, color: "rgba(243,244,241,0.55)", marginTop: 26 }}>
          {T.speed(lang === "en" ? rate.toFixed(1) : rate.toFixed(1).replace(".", ","))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* 7 · Tancament */
export function Outro({ dur, lang }: P) {
  const T = EXPLAINER[lang];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 15 } });
  const t = useIn(Math.round(dur * 0.25), 16);
  const fadeOut = interpolate(f, [dur - 20, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: C.ink, opacity: fadeOut }}>
      <Grid />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 50 }}>
        <div style={{ transform: `scale(${0.85 + 0.15 * s})`, opacity: s }}>
          <Wordmark size={170} />
        </div>
        <div style={{ ...display, fontSize: 64, color: C.paper, opacity: t, transform: `translateY(${(1 - t) * 16}px)` }}>
          {T.tagline}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: C.signal, transform: `scaleX(${t})`, transformOrigin: "left" }} />
    </AbsoluteFill>
  );
}

export function LogoBug() {
  return (
    <div style={{ position: "absolute", right: 60, top: 64, display: "flex", alignItems: "center", gap: 12 }}>
      <LogoMark size={40} />
    </div>
  );
}
