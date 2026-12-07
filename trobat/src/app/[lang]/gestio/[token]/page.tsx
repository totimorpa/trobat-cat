import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { deleteOwnItem, setClaimStatus, setItemReturned } from "@/app/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { ItemPhoto } from "@/components/ItemPhoto";
import { SubmitButton } from "@/components/FormBits";
import { formatDate, municipi } from "@/lib/catalog";
import { getClaims, getItemByToken } from "@/lib/queries";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";
import { ConfirmButton, CopyLink } from "./ClientBits";

type P = PageProps<"/[lang]/gestio/[token]">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ca").meta.manage, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default function GestioPage(props: P) {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-[600px] max-w-[1100px] bg-paper-2" />}>
      <Gestio {...props} />
    </Suspense>
  );
}

const CLAIM_TONE: Record<string, string> = {
  pendent: "bg-signal text-ink",
  acceptada: "bg-go text-white",
  rebutjada: "bg-muted text-white",
};

async function Gestio({ params, searchParams }: P) {
  await connection();
  const { token, lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const t = getDict(lang);
  const g = t.manage;
  const sp = await searchParams;
  const item = await getItemByToken(token);
  if (!item) notFound();
  const list = await getClaims(item.id);
  const isNew = sp.nou === "1";
  const m = municipi(item.municipalityCode);
  const returned = item.status === "retornat";
  const path = href(lang, `/gestio/${token}`);
  const claimLabel = (s: string) => (s === "pendent" ? g.pending : s === "acceptada" ? g.accepted : g.rejected);

  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-10 md:px-8">
      {isNew && (
        <section className="tag-cut mb-10 bg-signal p-6 md:p-8" role="status">
          <h1 className="display text-4xl md:text-5xl">{g.publishedTitle}</h1>
          <p className="mt-3 max-w-[60ch]">{g.published(item.ref)}</p>
          <div className="mt-5 max-w-2xl">
            <CopyLink path={path} />
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-sm text-muted">{g.private}</p>
          {isNew ? <h2 className="display mt-1 text-4xl">{item.title}</h2> : <h1 className="display mt-1 text-4xl md:text-5xl">{item.title}</h1>}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={item.status} lang={lang} />
            <span className="ref text-sm">{item.ref}</span>
          </div>
        </div>
        <Link href={href(lang, `/objecte/${item.ref}`)} className="btn btn-ghost">{g.publicPage}</Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section className="lg:col-span-7" aria-labelledby="sol">
          <h2 id="sol" className="condensed text-2xl font-bold">
            {g.requests}
            {list.length ? ` (${list.length})` : ""}
          </h2>
          <p className="mt-1 text-ink-3">{g.requestsLead}</p>

          {list.length === 0 ? (
            <div className="mt-6 border border-dashed border-ink p-6 text-ink-3">{g.none}</div>
          ) : (
            <ul className="mt-6 space-y-4">
              {list.map((c) => (
                <li key={c.id} className="border border-ink bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink px-5 py-3">
                    <p className="font-semibold">{c.name}</p>
                    <span className={`px-2 py-0.5 text-[0.8rem] font-semibold ${CLAIM_TONE[c.status]}`}>{claimLabel(c.status)}</span>
                  </div>
                  <div className="space-y-3 p-5">
                    <p className="whitespace-pre-line">{c.proof}</p>
                    <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                      {c.email && (<div><dt className="text-muted">{t.claim.email}</dt><dd><a className="link" href={`mailto:${c.email}`}>{c.email}</a></dd></div>)}
                      {c.phone && (<div><dt className="text-muted">{t.claim.phone}</dt><dd><a className="link" href={`tel:${c.phone}`}>{c.phone}</a></dd></div>)}
                      <div><dt className="text-muted">{g.sent}</dt><dd>{formatDate(c.createdAt, lang)}</dd></div>
                      {c.lostOn && (<div><dt className="text-muted">{g.lostOn}</dt><dd>{formatDate(c.lostOn, lang)}</dd></div>)}
                    </dl>
                    {c.status === "pendent" ? (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <form action={setClaimStatus.bind(null, token, c.id, "acceptada")}>
                          <SubmitButton className="btn btn-sm">{g.isOwner}</SubmitButton>
                        </form>
                        <form action={setClaimStatus.bind(null, token, c.id, "rebutjada")}>
                          <SubmitButton className="btn btn-ghost btn-sm">{g.noMatch}</SubmitButton>
                        </form>
                      </div>
                    ) : (
                      <form action={setClaimStatus.bind(null, token, c.id, "pendent")} className="pt-1">
                        <button className="text-sm underline underline-offset-4">{g.undo}</button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10 border-t border-ink pt-6">
            <h2 className="condensed text-2xl font-bold">{returned ? g.returnedTitle : g.returnTitle}</h2>
            <p className="mt-1 text-ink-3">{returned ? g.returnedText : g.returnText}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action={setItemReturned.bind(null, token, !returned)}>
                <SubmitButton className={returned ? "btn btn-ghost" : "btn btn-signal"}>{returned ? g.reopen : g.markReturned}</SubmitButton>
              </form>
              <form action={deleteOwnItem.bind(null, token, lang)}>
                <ConfirmButton className="btn btn-ghost" message={g.deleteConfirm}>{g.delete}</ConfirmButton>
              </form>
            </div>
          </div>
        </section>

        <aside className="lg:col-span-5">
          <div className="border border-ink bg-white">
            <div className="aspect-[4/3] border-b border-ink">
              <ItemPhoto url={item.photoUrl} category={item.category} alt={item.title} noPhoto={t.noPhoto} />
            </div>
            <dl className="divide-y divide-rule text-[0.95rem]">
              {[
                [t.report.pCategory, t.cat[item.category]],
                [t.item.found, `${formatDate(item.foundOn, lang)}, ${item.placeFound} (${m?.n})`],
                [t.report.pPickup, item.custodyType === "particular" ? t.custody.particular[0] : `${item.custodyName}, ${item.custodyAddress}`],
              ].map(([k, v]) => (
                <div key={k} className="px-5 py-3">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div className="bg-paper px-5 py-4">
                <dt className="text-sm font-semibold">{g.privDetails}</dt>
                <dd className="mt-1 whitespace-pre-line">{item.privateDetails || <span className="text-muted">{g.noPriv}</span>}</dd>
              </div>
            </dl>
          </div>
          {!isNew && (
            <div className="mt-6">
              <p className="mb-2 text-sm text-muted">{g.linkLabel}</p>
              <CopyLink path={path} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
