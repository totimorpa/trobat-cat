import type { Metadata } from "next";
import { Suspense } from "react";
import { getDict, isLang, type Lang } from "@/i18n/dict";
import { SupportForm } from "./SupportForm";

type P = PageProps<"/[lang]/suport">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ca").meta.support };
}

export default async function SuportPage({ params, searchParams }: P) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const s = getDict(lang).support;
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 md:px-8">
      <h1 className="display text-5xl md:text-6xl">{s.h1}</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Suspense fallback={<div className="h-[600px] bg-paper-2" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
        <section className="lg:col-span-5" aria-labelledby="faq">
          <h2 id="faq" className="condensed text-2xl font-bold">{s.faqTitle}</h2>
          <div className="mt-4 border-t border-ink">
            {s.faq.map(([q, a]) => (
              <details key={q} className="group border-b border-ink">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="ref pt-0.5 text-muted group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-ink-3">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: P["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <SupportForm topic={one(sp.tema)} itemRef={one(sp.ref).slice(0, 20)} />;
}
