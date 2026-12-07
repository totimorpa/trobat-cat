// Subtítols WebVTT del vídeo explicatiu per idioma, amb la mateixa línia de temps del vídeo
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const T = JSON.parse(readFileSync("src/data/timelines.json", "utf8"));
const LEAD = 0.5, GAP = 0.45;
const fmt = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = (s % 60).toFixed(3).padStart(6, "0"); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${x}`; };
mkdirSync("out/explicatiu", { recursive: true });
for (const [lang, segs] of Object.entries(T.explainer)) {
  let at = LEAD, out = "WEBVTT\n\n", n = 1;
  for (const seg of segs) {
    const chunks = [];
    let cur = [];
    for (const w of seg.words) {
      const len = cur.map((x) => x.w).join(" ").length;
      if (cur.length && len + w.w.length + 1 > 42) { chunks.push(cur); cur = []; }
      cur.push(w);
      if (/[.?!:]$/.test(w.w) && cur.map((x) => x.w).join(" ").length > 12) { chunks.push(cur); cur = []; }
    }
    if (cur.length) chunks.push(cur);
    chunks.forEach((c, i) => {
      const s = at + c[0].s, e = i + 1 < chunks.length ? at + chunks[i + 1][0].s : at + c[c.length - 1].e + 0.3;
      out += `${n++}\n${fmt(s)} --> ${fmt(e)}\n${c.map((x) => x.w).join(" ")}\n\n`;
    });
    at += seg.duration + GAP;
  }
  writeFileSync(`out/explicatiu/com-funciona-${lang}.vtt`, out);
}
console.log("vtt ok");
