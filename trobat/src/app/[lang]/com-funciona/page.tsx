import type { Metadata } from "next";
import Link from "next/link";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";

type P = PageProps<"/[lang]/com-funciona">;

/** Idiomes amb el vídeo ja renderitzat; la resta fan servir el català. */
const VIDEO_LANGS: Lang[] = ["ca", "es", "en"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLang(lang) ? lang : "ca");
  return { title: t.meta.how, description: t.meta.howDesc };
}

export default async function ComFunciona({ params }: P) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const h = getDict(lang).how;
  const vl = VIDEO_LANGS.includes(lang) ? lang : "ca";
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 md:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <h1 className="display text-5xl md:text-7xl lg:col-span-7">{h.h1}</h1>
        <p className="max-w-[52ch] text-lg text-ink-3 lg:col-span-5 lg:pt-4">{h.lead}</p>
      </div>

      <figure className="mt-10 border border-ink bg-ink">
        <video className="aspect-video w-full" controls preload="metadata" poster={`/video/com-funciona-${vl}.jpg`} playsInline>
          <source src={`/video/com-funciona-${vl}.mp4`} type="video/mp4" />
          <track kind="captions" src={`/video/com-funciona-${vl}.vtt`} srcLang={vl} label={vl.toUpperCase()} />
        </video>
        <figcaption className="border-t border-paper/15 px-5 py-3 text-sm text-paper/70">{h.videoCaption}</figcaption>
      </figure>

      <div className="mt-20 grid gap-16 lg:grid-cols-2">
        <Steps title={h.lostTitle} steps={h.lost} cta={{ href: href(lang, "/cerca"), label: h.lostCta }} />
        <Steps title={h.foundTitle} steps={h.found} cta={{ href: href(lang, "/reportar"), label: h.foundCta }} signal />
      </div>

      <section className="mt-24 grid gap-10 border-t border-ink pt-12 lg:grid-cols-12">
        <h2 className="display text-4xl lg:col-span-4">{h.proofTitle}</h2>
        <div className="prose-trobat text-ink-3 lg:col-span-8">
          <p>{h.proof1}</p>
          <ul>{h.proofList.map((x) => <li key={x}>{x}</li>)}</ul>
          <p>
            {h.proof2a} <Link className="link" href={href(lang, "/suport?tema=sense-proves")}>{h.proof2link}</Link>
            {h.proof2b}
          </p>
          <h2 className="text-ink">{h.lawTitle}</h2>
          <p>{h.law}</p>
          <h2 className="text-ink">{h.originTitle}</h2>
          <p>{h.origin}</p>
        </div>
      </section>
    </div>
  );
}

function Steps({ title, steps, cta, signal }: { title: string; steps: string[][]; cta: { href: string; label: string }; signal?: boolean }) {
  return (
    <section className={`border-t-4 pt-6 ${signal ? "border-signal" : "border-ink"}`}>
      <h2 className="condensed text-3xl font-bold">{title}</h2>
      <ol className="mt-8 space-y-8">
        {steps.map(([ti, d], i) => (
          <li key={ti} className="grid grid-cols-[3rem_1fr]">
            <span className="ref pt-1 text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="text-lg font-semibold">{ti}</h3>
              <p className="mt-1 max-w-[56ch] text-ink-3">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={cta.href} className={`btn mt-8 ${signal ? "btn-signal" : ""}`}>{cta.label}</Link>
    </section>
  );
}
