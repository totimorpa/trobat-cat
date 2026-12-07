import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CatalunyaMap } from "@/components/CatalunyaMap";
import { ItemCard } from "@/components/ItemCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { HeroSearch } from "@/components/HeroSearch";
import { CATEGORY_IDS } from "@/lib/catalog";
import { isDemoMode } from "@/lib/demo";
import { countsByMunicipality, publicStats, recentItems } from "@/lib/queries";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const t = getDict(lang);
  const h = t.home;
  return (
    <>
      {/* HERO: cercador a l'esquerra, mapa a la dreta */}
      <section className="border-b border-ink">
        <div className="mx-auto grid max-w-[1320px] lg:grid-cols-12">
          <div className="flex flex-col px-5 py-12 md:px-8 lg:col-span-5 lg:py-16 lg:pr-12">
            <h1 className="display text-[3.4rem] sm:text-[4.6rem] lg:text-[5.2rem]">{h.h1}</h1>
            <p className="mt-6 max-w-[44ch] text-lg text-ink-3">{h.lead}</p>

            <HeroSearch />

            <div className="mt-5 flex flex-wrap gap-2" aria-label={h.byCategory}>
              {CATEGORY_IDS.slice(0, 7).map((c) => (
                <Link
                  key={c}
                  href={href(lang, `/cerca?categoria=${c}`)}
                  className="inline-flex items-center gap-2 border border-ink/30 bg-white px-2.5 py-1.5 text-sm hover:border-ink"
                >
                  <CategoryIcon id={c} className="h-4 w-4" />
                  {t.cat[c]}
                </Link>
              ))}
            </div>

            <Suspense fallback={<div className="mt-auto h-20" />}>
              <Stats lang={lang} />
            </Suspense>
          </div>

          <div className="min-h-[560px] lg:col-span-7 lg:min-h-[720px]">
            <Suspense fallback={<div className="h-full min-h-[560px] bg-ink" />}>
              <MapWithCounts />
            </Suspense>
          </div>
        </div>
      </section>

      {/* COM FUNCIONA: dos recorreguts reals, per això numerats */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-5xl">{h.twoTitle}</h2>
            <p className="mt-5 max-w-[40ch] text-ink-3">{h.twoLead}</p>
            <Link href={href(lang, "/com-funciona")} className="link mt-5 inline-block">
              {h.twoMore}
            </Link>
          </div>
          <Track className="lg:col-span-4" title={h.lostTitle} steps={h.lostSteps} cta={{ href: href(lang, "/cerca"), label: h.lostCta }} />
          <Track className="lg:col-span-4" title={h.foundTitle} steps={h.foundSteps} cta={{ href: href(lang, "/reportar"), label: h.foundCta }} signal />
        </div>
      </section>

      {/* ÚLTIMS OBJECTES */}
      <section className="border-y border-ink bg-white">
        <div className="mx-auto max-w-[1320px] px-5 py-16 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-5xl">{h.recent}</h2>
            <Link href={href(lang, "/cerca")} className="btn btn-ghost">
              {h.seeAll}
            </Link>
          </div>
          <Suspense fallback={<div className="mt-10 h-80 bg-paper-2" />}>
            <Recent lang={lang} />
          </Suspense>
        </div>
      </section>

      {/* PROVES */}
      <section className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="display text-5xl">{h.proofTitle}</h2>
          <p className="mt-5 max-w-[44ch] text-ink-3">{h.proofLead}</p>
        </div>
        <ul className="grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:col-span-7">
          {h.proofs.map(([ti, d]) => (
            <li key={ti} className="bg-paper p-5">
              <h3 className="font-semibold">{ti}</h3>
              <p className="mt-1 text-sm text-ink-3">{d}</p>
            </li>
          ))}
          <li className="bg-signal p-5 sm:col-span-2">
            <h3 className="font-semibold">{h.noProofTitle}</h3>
            <p className="mt-1 text-sm">
              {h.noProofText}{" "}
              <Link href={href(lang, "/suport?tema=sense-proves")} className="font-semibold underline underline-offset-4">
                {h.noProofCta}
              </Link>
            </p>
          </li>
        </ul>
      </section>

      {/* PER QUÈ */}
      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-5xl">{h.whyTitle}</h2>
          </div>
          <div className="space-y-5 text-paper/80 lg:col-span-7">
            <p className="max-w-[62ch] text-lg">{h.why1}</p>
            <p className="max-w-[62ch]">{h.why2}</p>
            <div className="flex flex-wrap gap-3 pt-3">
              <Link href={href(lang, "/reportar")} className="btn btn-signal">
                {t.nav.found}
              </Link>
              <Link href={href(lang, "/com-funciona")} className="btn border-paper/40 bg-transparent text-paper hover:bg-paper hover:text-ink">
                {h.howCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

async function MapWithCounts() {
  await connection();
  const counts = await countsByMunicipality(await isDemoMode());
  return <CatalunyaMap counts={counts} />;
}

async function Stats({ lang }: { lang: Lang }) {
  await connection();
  const s = await publicStats(await isDemoMode());
  const labels = getDict(lang).home.stats;
  const items = [
    [s.active, labels[0]],
    [s.places, labels[1]],
    [s.returned, labels[2]],
  ] as const;
  return (
    <dl className="mt-auto grid grid-cols-3 gap-4 border-t border-ink pt-5 lg:mt-12">
      {items.map(([n, l]) => (
        <div key={l}>
          <dt className="sr-only">{l}</dt>
          <dd>
            <span className="condensed block text-4xl font-bold">{n}</span>
            <span className="block text-sm leading-snug text-muted">{l}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

async function Recent({ lang }: { lang: Lang }) {
  await connection();
  const list = await recentItems(8, await isDemoMode());
  const h = getDict(lang).home;
  if (list.length === 0) {
    return (
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-dashed border-ink p-8">
        <p className="max-w-[50ch] text-ink-3">{h.empty}</p>
        <Link href={href(lang, "/reportar")} className="btn btn-signal">
          {h.emptyCta}
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {list.map((i) => (
        <ItemCard key={i.id} item={i} lang={lang} />
      ))}
    </div>
  );
}

function Track({
  title,
  steps,
  cta,
  className = "",
  signal = false,
}: {
  title: string;
  steps: string[][];
  cta: { href: string; label: string };
  className?: string;
  signal?: boolean;
}) {
  return (
    <div className={`border-t-4 ${signal ? "border-signal" : "border-ink"} pt-5 ${className}`}>
      <h3 className="condensed text-2xl font-bold">{title}</h3>
      <ol className="mt-5 space-y-5">
        {steps.map(([ti, d], i) => (
          <li key={ti} className="grid grid-cols-[2.5rem_1fr] gap-2">
            <span className="ref pt-0.5 text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <p className="font-semibold">{ti}</p>
              <p className="mt-0.5 text-ink-3">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={cta.href} className={`btn mt-7 ${signal ? "btn-signal" : ""}`}>
        {cta.label}
      </Link>
    </div>
  );
}
