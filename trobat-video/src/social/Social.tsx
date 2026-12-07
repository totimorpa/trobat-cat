import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timelines from "../data/timelines.json";
import clipInfo from "../data/clips.json";
import { CatMap, Grid, LogoMark, Wordmark, ease, useIn } from "../parts";
import { C, display, fontCss, mono } from "../theme";
import { SOCIAL, type Lang } from "../texts";
import { FPS, layout, Wipe, type Seg } from "../Video";
import type { Word } from "../Captions";

export type VideoId = "perdut" | "trobat" | "corea" | "proves";
export const socialSegs = (v: VideoId, lang: Lang) =>
  (timelines as unknown as { social: Record<VideoId, Record<Lang, Seg[]>> }).social[v][lang];
export const socialLayout = (v: VideoId, lang: Lang) => layout(socialSegs(v, lang), 0.25, 0.22, 2.4);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const clipDur = (lang: Lang, name: string) => (clipInfo as Record<string, number>)[`${lang}/${name}`] ?? 25;

type SP = { dur: number; lang: Lang };

/* ---------------- Peces comunes ---------------- */

function TopBar() {
  return (
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: C.ink, padding: "10px 20px 10px 14px" }}>
        <LogoMark size={40} />
        <span style={{ ...display, fontStretch: "70%", fontSize: 40, color: C.paper }}>
          trobat<span style={{ color: "rgba(243,244,241,0.5)" }}>.cat</span>
        </span>
      </div>
    </div>
  );
}

function Progress({ total }: { total: number }) {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${(f / total) * 100}%`, background: C.signal, zIndex: 30 }} />;
}

/** Mòbil recte amb un clip de pantalla a dins. */
function Phone({ src, startFrom = 0, rate = 1, top = 330, width = 560 }: { src: string; startFrom?: number; rate?: number; top?: number; width?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 18, stiffness: 120 } });
  const h = (width * 844) / 390;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - width) / 2,
        top,
        width,
        height: h,
        border: `14px solid ${C.ink}`,
        background: C.paper,
        boxShadow: `22px 22px 0 ${C.signal}`,
        overflow: "hidden",
        transform: `translateY(${(1 - s) * 220}px)`,
        opacity: Math.min(1, s * 1.5),
        boxSizing: "content-box",
      }}
    >
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startFrom * FPS)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
}

function Label({ text, at = 0, top = 230, bg = C.signal, color = C.ink }: { text: string; at?: number; top?: number; bg?: string; color?: string }) {
  const k = useIn(at, 12);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 25 }}>
      <div
        style={{
          ...display,
          fontSize: 58,
          background: bg,
          color,
          padding: "10px 26px",
          clipPath: `polygon(0 0, ${k * 100}% 0, ${k * 100}% 100%, 0 100%)`,
        }}
      >
        {text}
      </div>
    </div>
  );
}

/** Subtítols grans per a vertical, paraula a paraula. */
function BigCaptions({ segments }: { segments: { from: number; words: Word[] }[] }) {
  const f = useCurrentFrame();
  const t = f / FPS;
  type Ch = { words: Word[]; s: number };
  let active: Ch | null = null;
  let base = 0;
  for (const seg of segments) {
    const chunks: Ch[] = [];
    let cur: Word[] = [];
    for (const w of seg.words) {
      const len = cur.map((x) => x.w).join(" ").length;
      if (cur.length && (len + w.w.length > 22 || cur.length >= 4)) {
        chunks.push({ words: cur, s: cur[0].s });
        cur = [];
      }
      cur.push(w);
      if (/[.?!:,]$/.test(w.w)) {
        chunks.push({ words: cur, s: cur[0].s });
        cur = [];
      }
    }
    if (cur.length) chunks.push({ words: cur, s: cur[0].s });
    chunks.forEach((c, i) => {
      const s = seg.from + c.s;
      const e = chunks[i + 1] ? seg.from + chunks[i + 1].s : seg.from + c.words[c.words.length - 1].e + 0.25;
      if (t >= s - 0.04 && t < e) {
        active = c;
        base = seg.from;
      }
    });
  }
  if (!active) return null;
  const a = active as Ch;
  const local = t - base;
  const pop = interpolate(local, [a.s - 0.04, a.s + 0.08], [0.92, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1440, display: "flex", justifyContent: "center", zIndex: 40 }}>
      <div
        style={{
          background: C.ink,
          padding: "16px 28px 20px",
          textAlign: "center",
          transform: `scale(${pop})`,
          boxShadow: `10px 10px 0 ${C.signal}`,
          maxWidth: 900,
        }}
      >
        {a.words.map((w, i) => {
          const on = local >= w.s && local < w.e + 0.06;
          return (
            <span key={i} style={{ ...display, fontStretch: "78%", fontWeight: 740, fontSize: 74, lineHeight: 1.05, color: on ? C.signal : C.paper }}>
              {w.w.replace(/trobat\.cat/i, "trobat.cat")}
              {i < a.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Silos({ names, strike = true, dur }: { names: string[]; strike?: boolean; dur: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" size={60} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 330, display: "flex", flexDirection: "column", gap: 28 }}>
        {names.map((n, i) => {
          const s = spring({ frame: f - i * 6, fps, config: { damping: 16 } });
          const st = interpolate(f, [dur * 0.35 + i * 5, dur * 0.35 + i * 5 + 10], [0, 1], clamp);
          return (
            <div key={n} style={{ position: "relative", border: `3px solid ${C.ink}`, background: "#fff", padding: "34px 40px", display: "flex", alignItems: "center", gap: 30, transform: `translateX(${(1 - s) * (i % 2 ? 300 : -300)}px)`, opacity: s }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.6">
                <path d="M5 11h14v10H5zM8 11V7h8v4" />
              </svg>
              <span style={{ ...display, fontSize: 84, color: C.ink }}>{n}</span>
              {strike && <div style={{ position: "absolute", left: 20, right: 20, top: "50%", height: 10, background: C.stop, transform: `scaleX(${st})`, transformOrigin: "left" }} />}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function Outro({ dur, lang, cta }: SP & { cta: string }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14 } });
  const t = useIn(10, 14);
  const free = useIn(22, 14);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 44, paddingBottom: 260 }}>
        <div style={{ ...display, fontSize: 70, color: "rgba(243,244,241,0.7)", opacity: t }}>{cta}</div>
        <div style={{ transform: `scale(${0.8 + 0.2 * s})`, opacity: s }}>
          <Wordmark size={150} />
        </div>
        <div style={{ ...mono, fontSize: 30, color: C.signal, opacity: free }}>{SOCIAL[lang].common.free}</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 24, background: C.signal, transform: `scaleX(${interpolate(f, [0, dur], [0, 1], clamp)})`, transformOrigin: "left" }} />
    </AbsoluteFill>
  );
}

/* ---------------- Escenes de cada vídeo ---------------- */

function IconBig({ id, size = 300 }: { id: "cartera" | "mobil" | "claus" | "bosses"; size?: number }) {
  const P: Record<string, React.ReactNode> = {
    cartera: <><path d="M3 6h16v3h2v10H3z" /><path d="M15 12h6v4h-6z" /></>,
    mobil: <><path d="M7 2h10v20H7z" /><path d="M11 18h2" /></>,
    claus: <><path d="M3 9h7v6H3z" /><path d="M10 12h11M17 12v4M20 12v3" /></>,
    bosses: <><path d="M4 8h16l-1 13H5z" /><path d="M8 8V4h8v4" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="miter" strokeLinecap="square">
      {P[id]}
    </svg>
  );
}

/** Ganxo de «perdut»: tres objectes que apareixen amb el text. */
function HookPerdut({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = SOCIAL[lang].perdut.hook;
  const ids = ["cartera", "mobil", "claus"] as const;
  const at = (i: number) => Math.round(i * dur * 0.24);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <div style={{ position: "absolute", top: 300, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 30 }}>
        {words.map((w, i) => {
          const s = spring({ frame: f - at(i), fps, config: { damping: 12, stiffness: 160 } });
          return (
            <div key={w} style={{ display: "flex", alignItems: "center", gap: 36, transform: `translateX(${(1 - s) * -500}px)`, opacity: s }}>
              <div style={{ width: 230, height: 230, background: i === 2 ? C.signal : C.paper, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconBig id={ids[i]} size={170} />
              </div>
              <span style={{ ...display, fontSize: 112, color: C.paper }}>{w}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function OneMap({ dur, lang, title }: SP & { title: string }) {
  const f = useCurrentFrame();
  const pts = ["Barcelona", "Girona", "Lleida", "Tarragona", "Reus", "Sabadell", "Terrassa", "Figueres", "Vic", "Manresa", "Tortosa", "Mataró", "Olot", "Vielha e Mijaran", "La Seu d'Urgell", "Sitges", "Blanes", "Puigcerdà", "Cambrils", "Badalona", "Igualada", "Balaguer", "Amposta", "Cadaqués"];
  void lang;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <Label text={title} top={250} />
      <div style={{ position: "absolute", left: 40, top: 370 }}>
        <CatMap draw={interpolate(f, [0, dur * 0.5], [0, 1], { ...clamp, easing: ease })} provincesFill={0.5} points={pts} pointsIn={interpolate(f, [8, dur * 0.85], [0, 1], clamp)} size={1000} />
      </div>
    </AbsoluteFill>
  );
}

function PhoneScene({ dur, lang, clip, start = 0, label, badge }: SP & { clip: string; start?: number; label?: string; badge?: string }) {
  const avail = clipDur(lang, clip) - start - 0.3;
  const rate = Math.min(2.6, Math.max(0.85, avail / (dur / FPS)));
  const b = useIn(14, 12);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" size={60} />
      {label && <Label text={label} top={210} bg={C.ink} color={C.paper} />}
      <Phone src={`clips/${lang}/${clip}.mp4`} startFrom={start} rate={rate} top={320} />
      {badge && (
        <div style={{ position: "absolute", right: 70, top: 380, background: C.signal, padding: "18px 26px", ...display, fontSize: 80, color: C.ink, transform: `rotate(${-6 * b}deg) scale(${b})`, zIndex: 30 }}>
          {badge}
        </div>
      )}
    </AbsoluteFill>
  );
}

function HookTrobat({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = SOCIAL[lang].trobat;
  const drop = spring({ frame: f, fps, config: { damping: 9, stiffness: 120 } });
  const q = useIn(Math.round(dur * 0.55), 10);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", color: C.signal, transform: `translateY(${(1 - drop) * -600}px) rotate(${(1 - drop) * 40 - 8}deg)` }}>
        <IconBig id="claus" size={520} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 860, ...display, fontSize: 110, color: C.paper, textAlign: "center", opacity: useIn(4, 12) }}>{T.hook}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center" }}>
        <div style={{ ...display, fontSize: 120, background: C.signal, color: C.ink, padding: "8px 30px", clipPath: `polygon(0 0, ${q * 100}% 0, ${q * 100}% 100%, 0 100%)` }}>{T.hook2}</div>
      </div>
    </AbsoluteFill>
  );
}

function PrivateLink({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const T = SOCIAL[lang].trobat;
  const strike = interpolate(f, [8, 20], [0, 1], clamp);
  const card = useIn(Math.round(dur * 0.3), 16);
  const typed = Math.round(interpolate(f, [dur * 0.35, dur * 0.75], [0, 22], clamp));
  const token = "trobat.cat/gestio/5G5AdTQVi9Tb".slice(0, 18 + typed);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" size={60} />
      <Label text={T.privateTitle} top={230} bg={C.ink} color={C.paper} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 400, border: `3px solid ${C.ink}`, background: "#fff", padding: "40px 46px", display: "flex", alignItems: "center", gap: 30 }}>
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.5"><path d="M7 2h10v20H7z" /><path d="M11 18h2" /></svg>
        <span style={{ ...mono, fontSize: 54, color: C.ink }}>6•• ••• •••</span>
        <div style={{ position: "absolute", left: 30, right: 30, top: "50%", height: 10, background: C.stop, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 680, opacity: card, transform: `translateY(${(1 - card) * 60}px)` }}>
        <div style={{ background: C.ink, color: C.paper, padding: "22px 34px", ...display, fontSize: 56 }}>{T.privateLink}</div>
        <div style={{ border: `3px solid ${C.ink}`, borderTop: 0, background: "#fff", padding: "34px" }}>
          <div style={{ ...mono, fontSize: 36, color: C.ink, borderBottom: `3px solid ${C.ink}`, paddingBottom: 18 }}>{token}</div>
          <div style={{ ...display, fontStretch: "85%", fontSize: 54, color: C.ink, marginTop: 24 }}>{T.privateText}</div>
          <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
            <div style={{ background: C.go, color: "#fff", padding: "10px 20px", fontFamily: "Archivo", fontWeight: 700, fontSize: 32 }}>✓</div>
            <div style={{ background: C.signal, color: C.ink, padding: "10px 20px", fontFamily: "Archivo", fontWeight: 700, fontSize: 32, flex: 1 }}>Marta P.</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

function CoreaStory({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const T = SOCIAL[lang].corea;
  const steps = [
    { t: T.lost, at: 0.04, c: C.stop },
    { t: T.found, at: 0.5, c: C.signal },
    { t: T.back, at: 0.75, c: C.go },
  ];
  const clock = interpolate(f, [dur * 0.32, dur * 0.52], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <Label text={T.place} top={240} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", color: C.paper }}>
        <IconBig id="bosses" size={300} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <svg width="260" height="260" viewBox="0 0 100 100">
          <rect x="6" y="6" width="88" height="88" fill="none" stroke={C.paper} strokeWidth="3" />
          <line x1="50" y1="50" x2={50 + 32 * Math.sin(clock * Math.PI * 2)} y2={50 - 32 * Math.cos(clock * Math.PI * 2)} stroke={C.signal} strokeWidth="5" />
          <line x1="50" y1="50" x2={50 + 22 * Math.sin((clock / 12) * Math.PI * 2)} y2={50 - 22 * Math.cos((clock / 12) * Math.PI * 2)} stroke={C.paper} strokeWidth="5" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 980, textAlign: "center", ...mono, fontSize: 44, color: C.signal, opacity: clock }}>{T.hour}</div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1080, display: "flex", flexDirection: "column", gap: 16 }}>
        {steps.map((s) => {
          const k = interpolate(f, [dur * s.at, dur * s.at + 10], [0, 1], clamp);
          return (
            <div key={s.t} style={{ display: "flex", alignItems: "center", gap: 20, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
              <div style={{ width: 30, height: 30, background: s.c }} />
              <span style={{ ...display, fontSize: 60, color: C.paper }}>{s.t}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function HookImpostor({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = SOCIAL[lang].proves;
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 150 } });
  const stamp = spring({ frame: f - Math.round(dur * 0.45), fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 520, height: 520, background: C.paper, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
          <IconBig id="cartera" size={360} />
          <div style={{ position: "absolute", right: -50, top: 40, border: `8px solid ${C.stop}`, color: C.stop, padding: "8px 22px", ...display, fontSize: 92, transform: `rotate(-12deg) scale(${stamp})`, opacity: stamp, background: "rgba(243,244,241,0.9)" }}>?</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 940, ...display, fontSize: 108, color: C.paper, textAlign: "center", opacity: useIn(6, 12) }}>{T.hook}</div>
    </AbsoluteFill>
  );
}

function SecretCard({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const T = SOCIAL[lang].proves;
  const reveal = interpolate(f, [dur * 0.35, dur * 0.55], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Grid color="rgba(14,27,44,0.07)" size={60} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 280, border: `3px solid ${C.ink}`, background: "#fff", boxShadow: `18px 18px 0 ${C.signal}` }}>
        <div style={{ height: 440, background: C.paper2, display: "flex", alignItems: "center", justifyContent: "center", color: C.ink3, borderBottom: `3px solid ${C.ink}`, position: "relative" }}>
          <IconBig id="cartera" size={240} />
          <span style={{ position: "absolute", left: 24, bottom: 18, ...mono, fontSize: 26, color: C.muted }}>{T.photo}</span>
        </div>
        <div style={{ padding: "34px 40px", background: C.ink, color: C.paper }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, ...display, fontSize: 50 }}>
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={C.signal} strokeWidth="2"><path d="M5 11h14v10H5zM8 11V7h8v4" /></svg>
            {T.hidden}
          </div>
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            {T.hiddenLines.map((l, i) => (
              <div key={l} style={{ fontFamily: "Archivo", fontSize: 40, color: C.paper, filter: `blur(${(1 - Math.min(1, reveal * 3 - i)) * 12}px)` }}>
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

function Checklist({ dur, lang }: SP) {
  const f = useCurrentFrame();
  const T = SOCIAL[lang].proves;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Grid size={60} />
      <div style={{ position: "absolute", left: 100, right: 100, top: 340, display: "flex", flexDirection: "column" }}>
        {T.checks.map((c, i) => {
          const at = Math.round(dur * (0.05 + i * 0.25));
          const k = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={c} style={{ display: "flex", alignItems: "center", gap: 34, padding: "40px 0", borderTop: "3px solid rgba(243,244,241,0.25)", opacity: k, transform: `translateX(${(1 - k) * 60}px)` }}>
              <svg width="90" height="90" viewBox="0 0 24 24">
                <rect x="1" y="1" width="22" height="22" fill={i === 2 ? C.signal : C.paper} />
                <path d="M6 12.5l4 4 8-9" fill="none" stroke={C.ink} strokeWidth="2.6" strokeDasharray="20" strokeDashoffset={20 - 20 * Math.min(1, k * 1.3)} />
              </svg>
              <span style={{ ...display, fontSize: 76, color: C.paper, lineHeight: 1 }}>{c}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/* ---------------- Guió visual de cada vídeo ---------------- */

type Scene = { span: number; render: (p: SP) => React.ReactNode };

const PLAN: Record<VideoId, (lang: Lang) => Scene[]> = {
  perdut: (lang) => [
    { span: 1, render: (p) => <HookPerdut {...p} /> },
    { span: 1, render: (p) => <Silos names={SOCIAL[lang].perdut.silos} dur={p.dur} /> },
    { span: 1, render: (p) => <OneMap {...p} title={SOCIAL[lang].perdut.oneTitle} /> },
    { span: 2, render: (p) => <PhoneScene {...p} clip="mPerdut" label={SOCIAL[lang].perdut.search} /> },
    { span: 1, render: (p) => <Outro {...p} cta={SOCIAL[lang].perdut.cta} /> },
  ],
  trobat: (lang) => [
    { span: 1, render: (p) => <HookTrobat {...p} /> },
    { span: 2, render: (p) => <PhoneScene {...p} clip="mTrobat" badge={SOCIAL[lang].trobat.twoMin} /> },
    { span: 1, render: (p) => <PrivateLink {...p} /> },
    { span: 1, render: (p) => <Outro {...p} cta={SOCIAL[lang].trobat.cta} /> },
  ],
  corea: (lang) => [
    { span: 2, render: (p) => <CoreaStory {...p} /> },
    { span: 1, render: (p) => <Silos names={SOCIAL[lang].corea.silos} dur={p.dur} /> },
    { span: 1, render: (p) => <PhoneScene {...p} clip="mMapa" label={SOCIAL[lang].corea.idea} /> },
    { span: 1, render: (p) => <Outro {...p} cta={SOCIAL[lang].corea.cta} /> },
  ],
  proves: (lang) => [
    { span: 1, render: (p) => <HookImpostor {...p} /> },
    { span: 1, render: (p) => <SecretCard {...p} /> },
    { span: 1, render: (p) => <PhoneScene {...p} clip="mProves" /> },
    { span: 1, render: (p) => <Checklist {...p} /> },
    { span: 1, render: (p) => <Outro {...p} cta={SOCIAL[lang].proves.cta} /> },
  ],
};

export function SocialVideo({ video, lang }: { video: VideoId; lang: Lang }) {
  const segs = socialSegs(video, lang);
  const { starts, total } = socialLayout(video, lang);
  const plan = PLAN[video](lang);
  // Inici de cada escena = inici del seu primer segment
  let idx = 0;
  const scenes = plan.map((sc, i) => {
    const from = i === 0 ? 0 : Math.round((starts[idx] - 0.12) * FPS);
    idx += sc.span;
    return { ...sc, from };
  });
  const music = (fr: number) => interpolate(fr, [0, 8, total - 45, total], [0.0, 0.2, 0.2, 0], clamp);

  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <style>{fontCss}</style>
      {scenes.map((sc, i) => {
        const to = i + 1 < scenes.length ? scenes[i + 1].from : total;
        return (
          <Sequence key={i} from={sc.from} durationInFrames={to - sc.from}>
            {sc.render({ dur: to - sc.from, lang })}
          </Sequence>
        );
      })}
      {scenes.slice(1).map((sc) => (
        <Wipe key={sc.from} at={sc.from} />
      ))}
      <TopBar />
      <Progress total={total} />
      <BigCaptions segments={segs.map((s, i) => ({ from: starts[i], words: s.words }))} />
      {segs.map((s, i) => (
        <Sequence key={s.id} from={Math.round(starts[i] * FPS)} durationInFrames={Math.ceil((s.duration + 0.1) * FPS)}>
          <Audio src={staticFile(s.src)} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/music/social.mp3")} volume={music} />
    </AbsoluteFill>
  );
}
