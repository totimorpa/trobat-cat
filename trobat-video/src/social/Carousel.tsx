import React from "react";
import { AbsoluteFill } from "remotion";
import { CatMap, Grid, LogoMark, Wordmark } from "../parts";
import { C, display, fontCss, mono } from "../theme";
import { CAROUSELS, type Lang } from "../texts";

export type CarouselId = "perdut" | "trobat";
export const SLIDES = 6;

function Frame({ children, dark, n }: { children: React.ReactNode; dark?: boolean; n: number }) {
  return (
    <AbsoluteFill style={{ background: dark ? C.ink : C.paper }}>
      <style>{fontCss}</style>
      <Grid color={dark ? "rgba(243,244,241,0.06)" : "rgba(14,27,44,0.07)"} size={54} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LogoMark size={38} />
          <span style={{ ...display, fontStretch: "70%", fontSize: 36, color: dark ? C.paper : C.ink }}>
            trobat<span style={{ color: dark ? "rgba(243,244,241,0.5)" : C.muted }}>.cat</span>
          </span>
        </div>
        <span style={{ ...mono, fontSize: 22, color: dark ? "rgba(243,244,241,0.5)" : C.muted }}>
          {n}/{SLIDES}
        </span>
      </div>
      {children}
    </AbsoluteFill>
  );
}

export function CarouselSlide({ id, lang, n }: { id: CarouselId; lang: Lang; n: number }) {
  const T = CAROUSELS[lang][id];
  if (n === 1) {
    return (
      <Frame dark n={n}>
        <div style={{ position: "absolute", right: -80, bottom: -60, opacity: 0.85 }}>
          <CatMap draw={1} provincesFill={0.6} points={["Barcelona", "Girona", "Lleida", "Tarragona", "Reus", "Vic", "Figueres", "Manresa", "Tortosa", "Sabadell", "Olot", "Sitges"]} pointsIn={1} size={820} />
        </div>
        <div style={{ position: "absolute", left: 80, right: 200, top: 220, ...display, fontSize: 120, color: C.paper }}>{T.title}</div>
        <div style={{ position: "absolute", left: 80, bottom: 90, background: C.signal, color: C.ink, padding: "14px 24px", ...display, fontSize: 44 }}>
          {lang === "en" ? "Swipe" : lang === "es" ? "Desliza" : "Llisca"}
        </div>
      </Frame>
    );
  }
  if (n === SLIDES) {
    return (
      <Frame dark n={n}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
          <Wordmark size={130} />
          <div style={{ ...display, fontSize: 60, color: C.paper, textAlign: "center", maxWidth: 820 }}>{T.endSub}</div>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 22, background: C.signal }} />
      </Frame>
    );
  }
  const [num, title, text] = T.slides[n - 2];
  const ICONS: Record<CarouselId, React.ReactNode[]> = {
    perdut: [
      <><rect x="3" y="3" width="13" height="13" /><path d="M16 16l5 5" /></>,
      <><path d="M4 2h12l4 4v16H4z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
      <><path d="M2 5h20v14H2z" /><path d="M5 9h6v6H5zM14 10h5M14 14h5" /></>,
      <><path d="M12 22s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12z" /><rect x="10" y="8" width="4" height="4" /></>,
    ],
    trobat: [
      <><path d="M2 7h5l2-3h6l2 3h5v13H2z" /><rect x="8" y="10" width="8" height="7" /></>,
      <><path d="M4 2h12l4 4v16H4z" /><path d="M8 12l3 3 5-6" /></>,
      <><path d="M5 11h14v10H5zM8 11V7h8v4" /></>,
      <><path d="M10 14a4 4 0 0 1 0-6l3-3a4 4 0 0 1 6 6l-2 2" /><path d="M14 10a4 4 0 0 1 0 6l-3 3a4 4 0 0 1-6-6l2-2" /></>,
    ],
  };
  return (
    <Frame n={n}>
      <div style={{ position: "absolute", left: 80, top: 230, ...mono, fontSize: 150, color: C.signal, WebkitTextStroke: `3px ${C.ink}` }}>{num}</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 470, ...display, fontSize: 118, color: C.ink }}>{title}</div>
      <div style={{ position: "absolute", left: 80, right: 120, top: 760, fontFamily: "Archivo", fontSize: 50, lineHeight: 1.3, color: C.ink3 }}>{text}</div>
      <svg style={{ position: "absolute", right: 80, bottom: 150 }} width="300" height="300" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.1" strokeLinejoin="miter" strokeLinecap="square">
        {ICONS[id][n - 2]}
      </svg>
      <div style={{ position: "absolute", right: 70, bottom: 140, width: 120, height: 120, background: C.signal, zIndex: -1 }} />
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 90, height: 12, background: C.ink }}>
        <div style={{ width: `${((n - 1) / (SLIDES - 2)) * 100}%`, height: "100%", background: C.signal }} />
      </div>
    </Frame>
  );
}
