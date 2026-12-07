import type { Metadata } from "next";
import { getDict, isLang, type Lang } from "@/i18n/dict";

type P = PageProps<"/[lang]/privacitat">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ca").meta.privacy };
}

export default async function PrivacitatPage({ params }: P) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const p = getDict(lang).privacy;
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 md:px-8">
      <h1 className="display text-5xl md:text-6xl">{p.h1}</h1>
      <div className="prose-trobat mt-8 text-[1.05rem] text-ink-3">
        <p>{p.intro}</p>
        <h2 className="text-ink">{p.publicTitle}</h2>
        <ul>{p.public.map((x) => <li key={x}>{x}</li>)}</ul>
        <h2 className="text-ink">{p.neverTitle}</h2>
        <ul>{p.never.map((x) => <li key={x}>{x}</li>)}</ul>
        <h2 className="text-ink">{p.keepTitle}</h2>
        <p>{p.keep}</p>
        <h2 className="text-ink">{p.mapsTitle}</h2>
        <p>{p.maps}</p>
        <h2 className="text-ink">{p.photosTitle}</h2>
        <p>{p.photos}</p>
      </div>
    </div>
  );
}
