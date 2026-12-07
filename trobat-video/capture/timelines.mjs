// Genera src/data/timelines.json per a tots els vídeos i idiomes, a partir dels MP3 + alineacions
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync } from "node:fs";
import { execFileSync } from "node:child_process";
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

function words(align) {
  const a = align.alignment ?? align.normalized_alignment ?? align;
  const ch = a.characters, st = a.character_start_times_seconds, en = a.character_end_times_seconds;
  const out = [];
  let cur = null;
  for (let i = 0; i < ch.length; i++) {
    if (/\s/.test(ch[i])) { if (cur) { out.push(cur); cur = null; } continue; }
    if (!cur) cur = { w: "", s: st[i], e: en[i] };
    cur.w += ch[i]; cur.e = en[i];
  }
  if (cur) out.push(cur);
  return out;
}

const guions = JSON.parse(readFileSync("audio/guions.json", "utf8"));
const caGuio = JSON.parse(readFileSync("audio/guio.json", "utf8")).segments;

function build(dir, segs, publicDir) {
  mkdirSync(`public/${publicDir}`, { recursive: true });
  return segs.map((s) => {
    const mp3 = `${dir}/${s.id}.mp3`;
    cpSync(mp3, `public/${publicDir}/${s.id}.mp3`);
    const ws = words(JSON.parse(readFileSync(`${dir}/${s.id}.json`, "utf8")));
    // Fem servir les paraules del guió (amb els accents bons) i els temps de l'alineació
    const script = s.text.split(/\s+/).filter(Boolean);
    let fixed = ws;
    if (script.length === ws.length) fixed = ws.map((w, i) => ({ ...w, w: script[i] }));
    else {
      // repartim per proporció si no quadra el nombre de paraules
      const t0 = ws[0]?.s ?? 0, t1 = ws[ws.length - 1]?.e ?? dur(mp3);
      const tot = script.reduce((a, w) => a + w.length + 1, 0);
      let acc = 0;
      fixed = script.map((w) => { const a = t0 + (acc / tot) * (t1 - t0); acc += w.length + 1; return { w, s: a, e: t0 + (acc / tot) * (t1 - t0) }; });
      console.log("aproximat:", mp3, script.length, ws.length);
    }
    return { id: s.id, text: s.text, src: `${publicDir}/${s.id}.mp3`, duration: dur(mp3), words: fixed };
  });
}

const out = { explainer: {}, social: {} };
out.explainer.ca = build("audio/voice", caGuio, "audio/explainer/ca");
for (const l of ["es", "en"]) out.explainer[l] = build(`audio/explainer/${l}`, guions.explainer[l], `audio/explainer/${l}`);
for (const [v, langs] of Object.entries(guions.social)) {
  out.social[v] = {};
  for (const [l, segs] of Object.entries(langs)) out.social[v][l] = build(`audio/social/${v}/${l}`, segs, `audio/social/${v}/${l}`);
}
mkdirSync("public/audio/music", { recursive: true });
cpSync("audio/music/bed.mp3", "public/audio/music/bed.mp3");
cpSync("audio/music/social.mp3", "public/audio/music/social.mp3");
writeFileSync("src/data/timelines.json", JSON.stringify(out));
for (const [v, langs] of Object.entries(out.social)) console.log(v, Object.entries(langs).map(([l, s]) => `${l}:${s.reduce((a, x) => a + x.duration, 0).toFixed(1)}s`).join(" "));
console.log("explainer", Object.entries(out.explainer).map(([l, s]) => `${l}:${s.reduce((a, x) => a + x.duration, 0).toFixed(1)}s`).join(" "));
