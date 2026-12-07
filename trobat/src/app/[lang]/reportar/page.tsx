import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { isDemoMode } from "@/lib/demo";
import { getDict, isLang, type Lang } from "@/i18n/dict";
import { ReportForm } from "./ReportForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/reportar">): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLang(lang) ? lang : "ca");
  return { title: t.meta.report, description: t.meta.reportDesc };
}

export default async function ReportarPage({ params }: PageProps<"/[lang]/reportar">) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const r = getDict(lang).report;
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 md:px-8">
      <div className="grid gap-6 border-b border-ink pb-8 lg:grid-cols-12">
        <h1 className="display text-5xl md:text-6xl lg:col-span-7">{r.h1}</h1>
        <p className="max-w-[52ch] text-ink-3 lg:col-span-5 lg:pt-3">{r.lead}</p>
      </div>
      <div className="mt-10">
        <Suspense fallback={<div className="h-[600px] bg-paper-2" />}>
          <Form />
        </Suspense>
      </div>
    </div>
  );
}

async function Form() {
  await connection();
  return <ReportForm demo={await isDemoMode()} />;
}
