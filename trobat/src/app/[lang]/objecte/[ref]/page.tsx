import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ItemPhoto } from "@/components/ItemPhoto";
import { MiniMap } from "@/components/MiniMap";
import { StatusBadge } from "@/components/StatusBadge";
import { CategoryIcon } from "@/components/CategoryIcon";
import { custodyLabel, daysAgo, formatDate, mapsUrl, municipi, provincia } from "@/lib/catalog";
import { isDemoMode } from "@/lib/demo";
import { getPublicItem } from "@/lib/queries";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";
import { ClaimForm } from "./ClaimForm";

type P = PageProps<"/[lang]/objecte/[ref]">;
const langOf = (l: string): Lang => (isLang(l) ? l : "ca");

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ref, lang: l } = await params;
  const lang = langOf(l);
  const t = getDict(lang);
  await connection();
  const item = await getPublicItem(ref, await isDemoMode());
  if (!item) return { title: t.meta.notFound };
  return {
    title: `${item.title}, ${municipi(item.municipalityCode)?.n ?? ""}`,
    description: `${t.cat[item.category]} · ${formatDate(item.foundOn, lang)} · ${item.ref}`,
    robots: item.isDemo ? { index: false } : undefined,
  };
}

export default function ObjectePage({ params }: P) {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-[700px] max-w-[1320px] bg-paper-2" />}>
      <Objecte params={params} />
    </Suspense>
  );
}

async function Objecte({ params }: { params: P["params"] }) {
  await connection();
  const { ref, lang: l } = await params;
  const lang = langOf(l);
  const t = getDict(lang);
  const it = t.item;
  const item = await getPublicItem(ref, await isDemoMode());
  if (!item) notFound();

  const m = municipi(item.municipalityCode);
  const [, cShort] = custodyLabel(item.custodyType, lang);
  const personal = item.custodyType === "particular";
  const returned = item.status === "retornat";
  const prov = provincia(item.provinceCode);
  const point: [number, number] | null = item.foundLat != null && item.foundLon != null ? [item.foundLon, item.foundLat] : null;
  const steps = personal ? it.stepsPersonal : it.stepsOffice(item.custodyName, item.custodyHours);

  return (
    <article className="mx-auto max-w-[1320px] px-5 pt-8 md:px-8">
      <nav aria-label={it.crumbs} className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href={href(lang, "/cerca")} className="hover:text-ink hover:underline">{t.nav.search}</Link>
        <span aria-hidden>/</span>
        <Link href={href(lang, `/cerca?provincia=${item.provinceCode}`)} className="hover:text-ink hover:underline">{prov}</Link>
        <span aria-hidden>/</span>
        <Link href={href(lang, `/cerca?municipi=${item.municipalityCode}`)} className="hover:text-ink hover:underline">{m?.n}</Link>
        <span aria-hidden>/</span>
        <span className="ref text-ink" aria-current="page">{item.ref}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={item.status} lang={lang} />
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-3">
              <CategoryIcon id={item.category} className="h-4 w-4" />
              {t.cat[item.category]}
            </span>
          </div>
          <h1 className="display mt-4 text-5xl md:text-6xl">{item.title}</h1>

          <div className="tag-cut mt-8 aspect-[4/3] overflow-hidden border border-ink bg-white">
            <ItemPhoto url={item.photoUrl} category={item.category} alt={item.title} size="large" noPhoto={t.noPhoto} />
          </div>

          {item.description && <p className="mt-6 max-w-[62ch] text-lg">{item.description}</p>}

          <dl className="mt-8 grid border-t border-ink sm:grid-cols-2">
            {[
              [it.ref, <span key="r" className="ref">{item.ref}</span>],
              [it.found, `${formatDate(item.foundOn, lang)} (${daysAgo(item.foundOn, lang)})`],
              [it.where, item.placeFound],
              [it.muni, m?.n === prov ? m?.n : `${m?.n}, ${prov}`],
            ].map(([k, v]) => (
              <div key={String(k)} className="border-b border-ink py-3 sm:odd:pr-6">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-6">
            <section className="border border-ink bg-white" aria-labelledby="on-es">
              <div className="bg-ink px-5 py-3 text-paper">
                <h2 id="on-es" className="font-semibold">{it.nowTitle}</h2>
              </div>
              <div className="p-5">
                {returned ? (
                  <p>{it.returnedOn(item.returnedAt ? formatDate(item.returnedAt, lang) : "")}</p>
                ) : personal ? (
                  <>
                    <p className="condensed text-xl font-semibold">{it.personalTitle}</p>
                    <p className="mt-2 text-ink-3">{it.personalText}</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted">{cShort}</p>
                    <p className="condensed mt-0.5 text-xl font-semibold">{item.custodyName}</p>
                    <dl className="mt-4 space-y-3 text-[0.95rem]">
                      <div>
                        <dt className="text-sm text-muted">{it.address}</dt>
                        <dd>{item.custodyAddress}</dd>
                      </div>
                      {item.custodyHours && (
                        <div>
                          <dt className="text-sm text-muted">{it.hours}</dt>
                          <dd>{item.custodyHours}</dd>
                        </div>
                      )}
                      {item.custodyPhone && (
                        <div>
                          <dt className="text-sm text-muted">{it.phone}</dt>
                          <dd><a className="link" href={`tel:${item.custodyPhone.replace(/\s/g, "")}`}>{item.custodyPhone}</a></dd>
                        </div>
                      )}
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a
                        href={mapsUrl({ lat: item.custodyLat, lon: item.custodyLon, address: item.custodyAddress, muni: m?.n ?? "" })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                      >
                        {it.directions}
                      </a>
                      <a href="#reclamar" className="btn btn-ghost">{it.announce}</a>
                    </div>
                  </>
                )}
              </div>
              <MiniMap code={item.municipalityCode} point={point} label={it.locator(m?.n ?? "")} />
            </section>
          </div>
        </aside>
      </div>

      {!returned && (
        <section className="mt-20 grid gap-10 border-t border-ink pt-12 lg:grid-cols-12" id="reclamar" aria-labelledby="recuperar">
          <div className="lg:col-span-5">
            <h2 id="recuperar" className="display text-5xl">{it.howTitle}</h2>
            <ol className="mt-8 space-y-6">
              {steps.map(([ti, d], i) => (
                <li key={ti} className="grid grid-cols-[2.5rem_1fr]">
                  <span className="ref pt-1 text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="font-semibold">{ti}</p>
                    <p className="text-ink-3">{d}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10 border-l-4 border-signal bg-white p-5">
              <h3 className="font-semibold">{it.proofsTitle}</h3>
              <ul className="mt-2 list-[square] space-y-1 pl-5 text-[0.95rem] text-ink-3">
                {it.proofs.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="mt-4 text-[0.95rem]">
                {it.noProof}{" "}
                <Link className="link" href={href(lang, `/suport?tema=sense-proves&ref=${item.ref}`)}>{it.noProofLink}</Link>{" "}
                {it.noProofEnd}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="condensed text-2xl font-bold">{personal ? it.claimPersonal : it.claimOffice}</h3>
            <p className="mb-5 mt-1 text-ink-3">{it.claimLead}</p>
            <ClaimForm itemRef={item.ref} personal={personal} />
          </div>
        </section>
      )}
    </article>
  );
}
