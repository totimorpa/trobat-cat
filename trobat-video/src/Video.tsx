import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import timelines from "./data/timelines.json";
import { Captions, type Word } from "./Captions";
import { Intro, Outro, Problem, Proof, Report, Search, Solution } from "./scenes/Scenes";
import { C, fontCss } from "./theme";
import type { Lang } from "./texts";

export const FPS = 30;
const LEAD = 0.5; // silenci inicial
const GAP = 0.45; // pausa entre frases
const TAIL = 2.4; // cua final

export type Seg = { id: string; src: string; duration: number; words: Word[] };
export const explainerSegs = (lang: Lang) => (timelines as unknown as { explainer: Record<Lang, Seg[]> }).explainer[lang];

export function layout(segs: Seg[], lead = LEAD, gap = GAP, tail = TAIL) {
  let t = lead;
  const starts = segs.map((s) => {
    const st = t;
    t += s.duration + gap;
    return st;
  });
  const total = t - gap + tail;
  return { starts, total: Math.ceil(total * FPS) };
}

const SCENES = [Intro, Problem, Solution, Search, Proof, Report, Outro];

export function Wipe({ at }: { at: number }) {
  const f = useCurrentFrame();
  const x = interpolate(f, [at - 8, at + 8], [-110, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f < at - 8 || f > at + 8) return null;
  return <div style={{ position: "absolute", top: 0, bottom: 0, left: `${x}%`, width: "100%", background: C.signal, zIndex: 50 }} />;
}

export function TrobatVideo({ lang }: { lang: Lang }) {
  const SEGS = explainerSegs(lang);
  const { starts, total } = layout(SEGS);
  const sceneFrom = starts.map((s, i) => (i === 0 ? 0 : Math.round((s - 0.25) * FPS)));
  const sceneTo = sceneFrom.map((_, i) => (i + 1 < sceneFrom.length ? sceneFrom[i + 1] : total));
  const musicVol = (f: number) =>
    interpolate(f, [0, 30, total - 75, total], [0, 0.16, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <style>{fontCss}</style>
      {SCENES.map((Scene, i) => (
        <Sequence key={i} from={sceneFrom[i]} durationInFrames={sceneTo[i] - sceneFrom[i]}>
          <Scene dur={sceneTo[i] - sceneFrom[i]} lang={lang} />
        </Sequence>
      ))}
      {sceneFrom.slice(1).map((f) => (
        <Wipe key={f} at={f} />
      ))}
      <Captions segments={SEGS.map((s, i) => ({ from: starts[i], words: s.words }))} />
      {SEGS.map((s, i) => (
        <Sequence key={s.id} from={Math.round(starts[i] * FPS)} durationInFrames={Math.ceil((s.duration + 0.1) * FPS)}>
          <Audio src={staticFile(s.src)} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/music/bed.mp3")} volume={musicVol} loop />
    </AbsoluteFill>
  );
}
