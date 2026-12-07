/**
 * Grava clips de pantalla de trobat.cat amb Chrome (CDP screencast, JPEG de qualitat alta)
 * i els converteix a MP4 a 30 fps amb ffmpeg.
 *
 * Ús: node capture/record.mjs [nom-del-clip]   (BASE=http://localhost:3100)
 */
import { chromium } from "playwright-core";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = path.resolve("public/clips");
const W = 1440;
const H = 900;
const DPR = 1.5;

// Cursor fals (fletxa) + marca de clic quadrada, coherents amb l'estil recte de la web
const CURSOR = `
(() => {
  const install = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div');
    c.id = '__cur';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2 L3 21 L8.5 16 L12 24 L15.5 22.5 L12 15 L19.5 15 Z" fill="#0e1b2c" stroke="#fff" stroke-width="1.6" stroke-linejoin="miter"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0px', top: '0px', zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(-3px,-2px)', transition: 'transform 80ms' });
    document.documentElement.appendChild(c);
    const st = document.createElement('style');
    st.textContent = 'body > div.bg-signal,form p.bg-signal{display:none!important} @keyframes __pulse{from{opacity:.9;transform:translate(-50%,-50%) scale(.4)}to{opacity:0;transform:translate(-50%,-50%) scale(1.6)}} .__clk{position:fixed;width:34px;height:34px;border:2px solid #ffb400;pointer-events:none;z-index:2147483646;animation:__pulse .45s ease-out forwards}';
    document.documentElement.appendChild(st);
  };
  const pos = (e) => { install(); const c = document.getElementById('__cur'); c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; window.__lastPos = [e.clientX, e.clientY]; };
  window.addEventListener('mousemove', pos, true);
  window.addEventListener('mousedown', (e) => {
    install();
    const k = document.createElement('div'); k.className = '__clk'; k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px';
    document.documentElement.appendChild(k); setTimeout(() => k.remove(), 600);
    const c = document.getElementById('__cur'); c.style.transform = 'translate(-3px,-2px) scale(.85)'; setTimeout(() => c.style.transform = 'translate(-3px,-2px)', 120);
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    install();
    if (window.__lastPos) { const c = document.getElementById('__cur'); c.style.left = window.__lastPos[0]+'px'; c.style.top = window.__lastPos[1]+'px'; }
  });
})();
`;

let mouse = { x: W / 2, y: H / 2 };

async function glide(page, x, y, ms = 700) {
  const steps = Math.max(8, Math.round(ms / 16));
  const from = { ...mouse };
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
    await page.waitForTimeout(16);
  }
  mouse = { x, y };
}

async function center(page, selector) {
  const el = page.locator(selector).first();
  await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox();
  if (!b) throw new Error("No trobo " + selector);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

async function clickOn(page, selector, ms = 700) {
  const p = await center(page, selector);
  await glide(page, p.x, p.y, ms);
  await page.waitForTimeout(150);
  await page.mouse.down();
  await page.mouse.up();
}

async function typeSlow(page, text, delay = 70) {
  for (const ch of text) {
    await page.keyboard.type(ch);
    await page.waitForTimeout(delay + Math.random() * 40);
  }
}

async function smoothScroll(page, dy, ms = 1200) {
  await page.evaluate(
    ([dy, ms]) =>
      new Promise((res) => {
        const y0 = window.scrollY;
        const t0 = performance.now();
        const f = (now) => {
          const t = Math.min(1, (now - t0) / ms);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, y0 + dy * e);
          t < 1 ? requestAnimationFrame(f) : res();
        };
        requestAnimationFrame(f);
      }),
    [dy, ms],
  );
}

/* ------------------------------ Clips ------------------------------ */

// Textos que s'escriuen a cada idioma
const TXT = {
  ca: { lost: "cartera", where: "Plaça de Catalunya, Barcelona", title: "Clauer amb dues claus i un mosquetó", desc: "Mosquetó negre, una clau daurada i una de seguretat.", priv: "Etiqueta amb la lletra M.", found: "Plaça del Mercadal, Reus", detail: "Davant del teatre", office: "Oficina d'objectes trobats de Reus", officeAddr: "Plaça del Mercadal, Reus", hours: "De dilluns a divendres, de 9 a 14 h", claimName: "Marta Puig", claimProof: "És marró, a dins hi ha el meu DNI i una foto del meu gos." },
  es: { lost: "cartera", where: "Plaça de Catalunya, Barcelona", title: "Llavero con dos llaves y un mosquetón", desc: "Mosquetón negro, una llave dorada y una de seguridad.", priv: "Etiqueta con la letra M.", found: "Plaça del Mercadal, Reus", detail: "Delante del teatro", office: "Oficina de objetos perdidos de Reus", officeAddr: "Plaça del Mercadal, Reus", hours: "De lunes a viernes, de 9 a 14 h", claimName: "Marta Puig", claimProof: "Es marrón, dentro está mi DNI y una foto de mi perro." },
  en: { lost: "wallet", where: "Plaça de Catalunya, Barcelona", title: "Keyring with two keys and a carabiner", desc: "Black carabiner, one gold key and one security key.", priv: "Tag with the letter M.", found: "Plaça del Mercadal, Reus", detail: "In front of the theatre", office: "Reus lost property office", officeAddr: "Plaça del Mercadal, Reus", hours: "Monday to Friday, 9 am to 2 pm", claimName: "Marta Puig", claimProof: "It's brown, inside there's my ID card and a photo of my dog." },
};

let L = "ca";
const P = (p) => BASE + (L === "ca" ? p : `/${L}${p === "/" ? "" : p}`);

async function pickPlace(page, inputSel, text) {
  await clickOn(page, inputSel, 700);
  await typeSlow(page, text, 55);
  const list = `${inputSel}-list [role=option]`;
  await page.waitForSelector(list, { timeout: 15000 });
  await page.waitForTimeout(500);
  const opt = page.locator(list).first();
  await opt.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const b = await opt.boundingBox();
  await glide(page, b.x + Math.min(160, b.width / 2), b.y + b.height / 2, 450);
  await page.waitForTimeout(200);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(500);
}

const nextBtn = "form:has(#r-title) button[type=submit]";

const CLIPS = {
  // Cercar des de l'inici i obrir una fitxa
  async cerca(page) {
    await page.goto(P("/"), { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    await clickOn(page, "#q", 900);
    await page.waitForTimeout(250);
    await typeSlow(page, TXT[L].lost, 90);
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await page.waitForURL(/cerca/);
    await page.waitForSelector("main a[href*='/objecte/']");
    await page.waitForTimeout(1100);
    const card = "main a[href*='/objecte/']";
    const p = await center(page, card);
    await glide(page, p.x, p.y, 800);
    await page.waitForTimeout(600);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForURL(/objecte/);
    await page.waitForSelector("#on-es");
    await page.waitForTimeout(1600);
    await glide(page, page.viewportSize().width * 0.8, 420, 700);
    await page.waitForTimeout(900);
    await smoothScroll(page, 760, 1600);
    await page.waitForTimeout(1400);
    await smoothScroll(page, 420, 1200);
    await page.waitForTimeout(1500);
  },

  // Mapa: província → municipi → resultats
  async mapa(page) {
    await page.goto(P("/"), { waitUntil: "networkidle" });
    await page.waitForSelector("svg path[role=button]");
    await page.waitForTimeout(800);
    const prov = async (name) => center(page, `path[role=button][aria-label^='${name}']`);
    const bcn = await prov("Barcelona");
    await glide(page, bcn.x, bcn.y, 900);
    await page.waitForTimeout(700);
    const lle = await prov("Lleida");
    await glide(page, lle.x, lle.y, 700);
    await page.waitForTimeout(600);
    const gi = await prov("Girona");
    await glide(page, gi.x, gi.y, 700);
    await page.waitForTimeout(700);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(1500);
    const items = page.locator("aside ol li a");
    for (let i = 0; i < 3; i++) {
      const b = await items.nth(i).boundingBox();
      await glide(page, b.x + 60, b.y + b.height / 2, 500);
      await page.waitForTimeout(650);
    }
    const b0 = await items.nth(0).boundingBox();
    await glide(page, b0.x + 60, b0.y + b0.height / 2, 500);
    await page.waitForTimeout(400);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForURL(/cerca/);
    await page.waitForSelector("main a[href*='/objecte/']");
    await page.waitForTimeout(2200);
  },

  // Registrar una troballa, de principi a fi (amb cercador d'adreces)
  async reportar(page) {
    const T = TXT[L];
    await page.goto(P("/reportar"), { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await clickOn(page, "#r-title", 800);
    await typeSlow(page, T.title, 40);
    await page.waitForTimeout(300);
    await clickOn(page, "label:has(input[value=claus])", 700);
    await page.waitForTimeout(300);
    await clickOn(page, "#r-desc", 600);
    await typeSlow(page, T.desc, 22);
    await clickOn(page, "#r-priv", 600);
    await typeSlow(page, T.priv, 28);
    await page.waitForTimeout(400);
    await clickOn(page, nextBtn, 800);
    await page.waitForTimeout(900);
    await pickPlace(page, "#r-loc", T.found);
    await clickOn(page, "#r-detail", 600);
    await typeSlow(page, T.detail, 40);
    await page.waitForTimeout(500);
    await clickOn(page, nextBtn, 700);
    await page.waitForTimeout(900);
    await clickOn(page, "label:has(input[value=oficina])", 700);
    await page.waitForTimeout(500);
    await clickOn(page, "#r-cn", 600);
    await typeSlow(page, T.office, 28);
    await pickPlace(page, "#r-ca", T.officeAddr);
    await clickOn(page, "#r-ch", 600);
    await typeSlow(page, T.hours, 22);
    await page.waitForTimeout(300);
    await clickOn(page, nextBtn, 700);
    await page.waitForTimeout(1200);
    await smoothScroll(page, 260, 900);
    await page.waitForTimeout(1500);
    await clickOn(page, nextBtn, 900);
    await page.waitForURL(/gestio/);
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(2500);
    await smoothScroll(page, 380, 1300);
    await page.waitForTimeout(1800);
  },

  /* ---------- Clips verticals (mòbil) per a xarxes ---------- */

  async mPerdut(page) {
    const T = TXT[L];
    await page.goto(P("/"), { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    await clickOn(page, "#q", 700);
    await typeSlow(page, T.lost, 90);
    await pickPlace(page, "#on", T.where);
    await page.waitForTimeout(400);
    await clickOn(page, "form[role=search] button[type=submit]", 600);
    await page.waitForURL(/cerca/);
    await page.waitForSelector("main a[href*='/objecte/']");
    await page.waitForTimeout(1500);
    await smoothScroll(page, 260, 900);
    await page.waitForTimeout(700);
    await clickOn(page, "main a[href*='/objecte/']", 700);
    await page.waitForURL(/objecte/);
    await page.waitForSelector("#on-es");
    await page.waitForTimeout(1400);
    const box = await page.locator("#on-es").boundingBox();
    await smoothScroll(page, box.y - 90, 1500);
    await page.waitForTimeout(2600);
  },

  async mTrobat(page) {
    const T = TXT[L];
    await page.goto(P("/reportar"), { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await clickOn(page, "#r-title", 700);
    await typeSlow(page, T.title, 35);
    await clickOn(page, "label:has(input[value=claus])", 600);
    await page.waitForTimeout(300);
    await clickOn(page, nextBtn, 700);
    await page.waitForTimeout(800);
    await pickPlace(page, "#r-loc", T.found);
    await page.waitForTimeout(600);
    await clickOn(page, nextBtn, 700);
    await page.waitForTimeout(800);
    await clickOn(page, "label:has(input[value=oficina])", 600);
    await clickOn(page, "#r-cn", 500);
    await typeSlow(page, T.office, 25);
    await pickPlace(page, "#r-ca", T.officeAddr);
    await clickOn(page, nextBtn, 700);
    await page.waitForTimeout(1000);
    await clickOn(page, nextBtn, 800);
    await page.waitForURL(/gestio/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(3200);
  },

  async mMapa(page) {
    await page.goto(P("/"), { waitUntil: "networkidle" });
    await page.waitForSelector("svg path[role=button]");
    const svg = await page.locator("svg[role=group]").boundingBox();
    await page.evaluate((y) => window.scrollTo({ top: y - 40 }), svg.y);
    await page.waitForTimeout(1200);
    const bcn = await center(page, "path[role=button][aria-label^='Barcelona']");
    await glide(page, bcn.x, bcn.y, 700);
    await page.waitForTimeout(500);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(2200);
    await smoothScroll(page, 420, 1200);
    await page.waitForTimeout(1200);
    const a = page.locator("aside ol li a").first();
    const b = await a.boundingBox();
    await glide(page, b.x + 80, b.y + b.height / 2, 600);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForURL(/cerca/);
    await page.waitForSelector("main a[href*='/objecte/']");
    await page.waitForTimeout(2500);
  },

  async mProves(page) {
    const T = TXT[L];
    await page.goto(P("/cerca?q=" + encodeURIComponent(T.lost)), { waitUntil: "networkidle" });
    await page.waitForSelector("main a[href*='/objecte/']");
    const href = await page.locator("main a[href*='/objecte/']").first().getAttribute("href");
    await page.goto(BASE + href + "#reclamar", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const ol = await page.locator("#recuperar").boundingBox();
    await page.evaluate((y) => window.scrollTo({ top: y }), ol.y + (await page.evaluate(() => scrollY)) - 30);
    await page.waitForTimeout(1500);
    await smoothScroll(page, 520, 1400);
    await page.waitForTimeout(1800);
    await clickOn(page, "#c-name", 700);
    await typeSlow(page, T.claimName, 60);
    await clickOn(page, "#c-proof", 700);
    await typeSlow(page, T.claimProof, 30);
    await page.waitForTimeout(1800);
  },
};

async function record(name, lang, mobile) {
  L = lang;
  const VW = mobile ? 390 : W;
  const VH = mobile ? 844 : H;
  const SCALE = mobile ? 2 : DPR;
  const browser = await chromium.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
  });
  const ctx = await browser.newContext({
    viewport: { width: VW, height: VH },
    deviceScaleFactor: SCALE,
    locale: { ca: "ca-ES", es: "es-ES", en: "en-GB" }[lang],
    isMobile: !!mobile,
    hasTouch: false,
  });
  await ctx.addCookies([{ name: "trobat_demo", value: "1", url: BASE }]);
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  mouse = { x: VW * 0.62, y: VH * 0.55 };
  await page.mouse.move(mouse.x, mouse.y);

  const outDir = path.join(OUT, lang);
  await mkdir(outDir, { recursive: true });
  const dir = path.join(outDir, `${name}-frames`);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  let recording = false;
  cdp.on("Page.screencastFrame", async (f) => {
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (!recording) return;
    const file = path.join(dir, String(frames.length).padStart(6, "0") + ".jpg");
    frames.push({ file, t: f.metadata.timestamp });
    await writeFile(file, Buffer.from(f.data, "base64"));
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: VW * SCALE, maxHeight: VH * SCALE, everyNthFrame: 1 });
  recording = true;
  const t0 = Date.now() / 1000;
  try {
    await CLIPS[name](page);
  } catch (e) {
    await page.screenshot({ path: `/tmp/claude-501/fail-${lang}-${name}.png`, fullPage: false }).catch(() => {});
    await browser.close();
    throw e;
  }
  const t1 = Date.now() / 1000;
  recording = false;
  await cdp.send("Page.stopScreencast");
  await browser.close();

  // Fitxer concat amb la durada real de cada fotograma
  let list = "";
  for (let i = 0; i < frames.length; i++) {
    const next = i + 1 < frames.length ? frames[i + 1].t : t1;
    const dur = Math.min(3.5, Math.max(0.001, next - frames[i].t));
    list += `file '${frames[i].file}'\nduration ${dur.toFixed(4)}\n`;
  }
  list += `file '${frames[frames.length - 1].file}'\n`;
  const listFile = path.join(dir, "list.txt");
  await writeFile(listFile, list);
  const out = path.join(outDir, `${name}.mp4`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listFile,
    "-vf", `fps=30,scale=${VW * SCALE}:${VH * SCALE}:flags=lanczos,format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-movflags", "+faststart", out,
  ]);
  await rm(dir, { recursive: true, force: true });
  console.log(`${lang}/${name}: ${frames.length} fotogrames, ${(t1 - t0).toFixed(1)} s`);
}

// Ús: node capture/record.mjs <clip|all|desktop|mobile> <ca|es|en|all>
const DESKTOP = ["cerca", "mapa", "reportar"];
const MOBILE = ["mPerdut", "mTrobat", "mMapa", "mProves"];
const arg = process.argv[2] ?? "all";
const names = arg === "all" ? [...DESKTOP, ...MOBILE] : arg === "desktop" ? DESKTOP : arg === "mobile" ? MOBILE : [arg];
const langs = !process.argv[3] || process.argv[3] === "all" ? ["ca", "es", "en"] : [process.argv[3]];
for (const lang of langs) for (const n of names) {
  try {
    await record(n, lang, n.startsWith("m"));
  } catch (e) {
    console.log(`ERROR ${lang}/${n}: ${e.message.split("\n")[0]}`);
  }
}
