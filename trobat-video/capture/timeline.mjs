// Construeix src/data/timeline.json a partir dels àudios generats (durades + alineació de paraules)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
const guio = JSON.parse(readFileSync("audio/guio.json", "utf8"));
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

function silences(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const out = []; let s = null;
  for (const m of r.matchAll(/silence_(start|end): ([\d.]+)/g)) { if (m[1] === "start") s = +m[2]; else if (s !== null) { out.push({ s, e: +m[2] }); s = null; } }
  return out;
}

function words(text, align, d, file) {
  const out = [];
  if (align?.characters?.length) {
    const ch = align.characters, st = align.character_start_times_seconds, en = align.character_end_times_seconds;
    let cur = null;
    for (let i = 0; i < ch.length; i++) {
      if (/\s/.test(ch[i])) { if (cur) { out.push(cur); cur = null; } continue; }
      if (!cur) cur = { w: "", s: st[i], e: en[i] };
      cur.w += ch[i]; cur.e = en[i];
    }
    if (cur) out.push(cur);
    return out;
  }
  // sense alineació: repartim les lletres només sobre els trams amb veu (fora dels silencis reals)
  const ws = text.split(/\s+/);
  const sil = silences(file).filter((x) => x.e - x.s > 0.12);
  const regions = [];
  let t0 = 0;
  for (const x of sil) { if (x.s > t0 + 0.02) regions.push([t0, x.s]); t0 = x.e; }
  if (d > t0 + 0.02) regions.push([t0, d]);
  const speech = regions.reduce((a, [x, y]) => a + (y - x), 0);
  const at = (u) => { // u: segons de veu acumulats → temps real
    for (const [x, y] of regions) { if (u <= y - x) return x + u; u -= y - x; }
    return d;
  };
  const weights = ws.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
  const tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  ws.forEach((w, i) => {
    const a = (acc / tot) * speech; acc += weights[i]; const b = (acc / tot) * speech;
    out.push({ w, s: at(a), e: at(b) });
  });
  return out;
}

const segs = guio.segments.map((s) => {
  const file = `audio/voice/${s.id}.mp3`;
  if (!existsSync(file)) throw new Error("Falta " + file);
  const d = dur(file);
  const aj = `audio/voice/${s.id}.json`;
  const align = existsSync(aj) ? JSON.parse(readFileSync(aj, "utf8")) : null;
  const a = align?.alignment ?? align?.normalized_alignment ?? align;
  return { id: s.id, text: s.text, duration: d, words: words(s.text, a, d, file), aligned: !!a?.characters };
});
const music = existsSync("audio/music/bed.mp3") ? { file: "audio/music/bed.mp3", duration: dur("audio/music/bed.mp3") } : null;
writeFileSync("src/data/timeline.json", JSON.stringify({ segments: segs, music }, null, 1));
console.log(segs.map((s) => `${s.id} ${s.duration.toFixed(2)}s ${s.aligned ? "alineat" : "estimat"}`).join("\n"), "\nmúsica:", music?.duration);
