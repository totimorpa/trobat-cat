// Renderitza vídeos i carrusels. Ús: node capture/render.mjs <carousels|social|explainer|all> [lang]
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, getCompositions } from "@remotion/renderer";
import { mkdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";

const what = process.argv[2] ?? "all";
const onlyLang = process.argv[3] && process.argv[3] !== "all" ? process.argv[3] : undefined;
const idFilter = process.argv[4] ? new RegExp(process.argv[4]) : null;
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comps = await getCompositions(serveUrl, { browserExecutable });

for (const c of comps) {
  const [kind, ...rest] = c.id.split("-");
  const lang = kind === "carousel" ? rest[1] : rest[rest.length - 1];
  if (onlyLang && lang !== onlyLang) continue;
  if (idFilter && !idFilter.test(c.id)) continue;
  if (kind === "carousel" && (what === "carousels" || what === "all")) {
    const [id, l, n] = rest;
    const dir = `out/carrusels/${l}`;
    mkdirSync(dir, { recursive: true });
    await renderStill({ composition: c, serveUrl, output: `${dir}/${id}-${n}.png`, browserExecutable, imageFormat: "png" });
    console.log("ok", c.id);
  } else if ((kind === "social" && (what === "social" || what === "all")) || (kind === "explainer" && (what === "explainer" || what === "all"))) {
    const dir = kind === "social" ? `out/xarxes/${lang}` : `out/explicatiu`;
    mkdirSync(dir, { recursive: true });
    const name = kind === "social" ? `${rest[0]}.mp4` : `com-funciona-${lang}.mp4`;
    const target = `${dir}/${name}`;
    if (existsSync(target) && statSync(target).mtimeMs > Date.now() - 6 * 3600e3 && process.env.FORCE !== "1") { console.log("ok", c.id, "(ja fet)"); continue; }
    for (let attempt = 1; attempt <= 3; attempt++) {
    try {
    const composition = await selectComposition({ serveUrl, id: c.id, browserExecutable });
    await renderMedia({
      timeoutInMilliseconds: 90000,
      composition,
      serveUrl,
      codec: "h264",
      crf: 19,
      audioBitrate: "192k",
      outputLocation: `${dir}/${name}`,
      browserExecutable,
      concurrency: 4,
    });
    console.log("ok", c.id);
    break;
    } catch (e) {
      console.log("FAIL", c.id, attempt, String(e.message).split("\n")[0]);
    }
    }
  }
}
