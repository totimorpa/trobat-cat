import { readdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
const out = {};
for (const l of ["ca", "es", "en"]) {
  const d = `public/clips/${l}`;
  if (!existsSync(d)) continue;
  for (const f of readdirSync(d).filter((x) => x.endsWith(".mp4"))) {
    out[`${l}/${f.replace(".mp4", "")}`] = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${d}/${f}`]).toString().trim());
  }
}
writeFileSync("src/data/clips.json", JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "clips");
