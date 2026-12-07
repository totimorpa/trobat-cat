import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { adminCloseSupport, adminDeleteItem, adminLogout, adminSetClaim, adminSetStatus } from "@/app/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { SubmitButton } from "@/components/FormBits";
import { ConfirmButton } from "@/app/[lang]/gestio/[token]/ClientBits";
import { adminConfigured, isAdmin, usingDevPassword } from "@/lib/admin";
import { adminOverview } from "@/lib/queries";
import { STATUS_IDS, categoryLabel, custodyLabel, formatDate, municipi } from "@/lib/catalog";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Panell del personal", robots: { index: false } };

export default function AdminPage(props: PageProps<"/[lang]/admin">) {
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 md:px-8">
      <Suspense fallback={<div className="h-[600px] bg-paper-2" />}>
        <Admin {...props} />
      </Suspense>
    </div>
  );
}

const TABS = [
  ["objectes", "Objectes"],
  ["reclamacions", "Sol·licituds pendents"],
  ["suport", "Suport"],
] as const;

async function Admin({ params, searchParams }: PageProps<"/[lang]/admin">) {
  await connection();
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  const t = getDict(lang);
  const STATUS = Object.fromEntries(STATUS_IDS.map((k) => [k, { label: t.status[k] }]));
  const A = (p: string) => href(lang, p);
  if (!(await isAdmin())) {
    return (
      <>
        <h1 className="display text-5xl">Panell del personal</h1>
        <p className="mt-4 max-w-[58ch] text-ink-3">
          Per a oficines municipals, cossos policials i operadors de transport que custodien objectes, i per a
          l&apos;equip de moderació.
        </p>
        {adminConfigured() ? (
          <LoginForm devHint={usingDevPassword()} lang={lang} />
        ) : (
          <p className="mt-8 border-l-4 border-stop bg-white p-4">
            El panell no està actiu: cal definir la variable d&apos;entorn ADMIN_PASSWORD.
          </p>
        )}
      </>
    );
  }

  const sp = await searchParams;
  const vista = (Array.isArray(sp.vista) ? sp.vista[0] : sp.vista) || "objectes";
  const estat = (Array.isArray(sp.estat) ? sp.estat[0] : sp.estat) || "";
  const font = (Array.isArray(sp.font) ? sp.font[0] : sp.font) || "";
  const data = await adminOverview(estat || undefined, font === "demo" ? true : font === "real" ? false : undefined);
  const openSupport = data.support.filter((s) => s.status === "obert").length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-5xl">Panell del personal</h1>
        <div className="flex gap-2">
          <Link href={A("/reportar")} className="btn btn-signal">{t.nav.found}</Link>
          <form action={adminLogout.bind(null, lang)}><button className="btn btn-ghost">Sortir</button></form>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-px border border-ink bg-ink md:grid-cols-5">
        {[...Object.keys(STATUS).map((k) => [STATUS[k].label, data.totals[k] ?? 0] as const), ["Suport obert", openSupport] as const].map(([l, n]) => (
          <div key={l} className="bg-paper p-4">
            <dt className="text-sm text-muted">{l}</dt>
            <dd className="text-3xl font-bold condensed">{n}</dd>
          </div>
        ))}
      </dl>

      <nav className="mt-8 flex gap-px border-b border-ink" aria-label="Seccions">
        {TABS.map(([id, label]) => (
          <Link
            key={id}
            href={A(`/admin?vista=${id}`)}
            aria-current={vista === id ? "page" : undefined}
            className={`px-4 py-2.5 text-sm font-medium ${vista === id ? "bg-ink text-paper" : "hover:bg-paper-2"}`}
          >
            {label}
            {id === "reclamacions" && data.claims.length > 0 && ` (${data.claims.length})`}
            {id === "suport" && openSupport > 0 && ` (${openSupport})`}
          </Link>
        ))}
      </nav>

      {vista === "objectes" && (
        <section className="mt-6">
          <div className="flex flex-wrap gap-2 text-sm">
            {[["", "Tots"], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([k, lb]) => (
              <Link key={k} href={A(`/admin?vista=objectes${k ? `&estat=${k}` : ""}${font ? `&font=${font}` : ""}`)} className={`border px-2.5 py-1 ${estat === k ? "border-ink bg-ink text-paper" : "border-ink/30 bg-white hover:border-ink"}`}>
                {lb}
              </Link>
            ))}
            <span className="mx-2 border-l border-ink/30" />
            {[["", "Reals i demo"], ["real", "Reals"], ["demo", "Demo"]].map(([k, lb]) => (
              <Link key={k} href={A(`/admin?vista=objectes${estat ? `&estat=${estat}` : ""}${k ? `&font=${k}` : ""}`)} className={`border px-2.5 py-1 ${font === k ? "border-ink bg-ink text-paper" : "border-ink/30 bg-white hover:border-ink"}`}>
                {lb}
              </Link>
            ))}
          </div>
          <div className="mt-4 overflow-x-auto border border-ink bg-white">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-ink bg-paper">
                <tr>
                  {["Referència", "Objecte", "Lloc", "Custòdia", "Trobat", "Estat", "Accions"].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {data.items.map((i) => (
                  <tr key={i.id} className="align-top">
                    <td className="ref whitespace-nowrap px-3 py-3 text-xs"><Link className="link" href={A(`/objecte/${i.ref}`)}>{i.ref}</Link>{i.isDemo && <span className="ml-1 bg-signal px-1 text-[0.65rem]">demo</span>}</td>
                    <td className="px-3 py-3">
                      <span className="font-medium">{i.title}</span>
                      <span className="block text-muted">{categoryLabel(i.category, lang)}</span>
                    </td>
                    <td className="px-3 py-3">{municipi(i.municipalityCode)?.n}</td>
                    <td className="px-3 py-3">{i.custodyType === "particular" ? custodyLabel("particular", lang)[1] : i.custodyName}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{formatDate(i.foundOn, lang, { month: "short" })}</td>
                    <td className="px-3 py-3"><StatusBadge status={i.status} lang={lang} /></td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Link className="btn btn-ghost btn-sm" href={A(`/gestio/${i.manageToken}`)}>Gestionar</Link>
                        {i.status !== "retornat" && (
                          <form action={adminSetStatus.bind(null, i.id, "retornat")}><SubmitButton className="btn btn-sm">Retornat</SubmitButton></form>
                        )}
                        {i.status === "amagat" ? (
                          <form action={adminSetStatus.bind(null, i.id, "custodiat")}><SubmitButton className="btn btn-ghost btn-sm">Mostrar</SubmitButton></form>
                        ) : (
                          <form action={adminSetStatus.bind(null, i.id, "amagat")}><SubmitButton className="btn btn-ghost btn-sm">Ocultar</SubmitButton></form>
                        )}
                        <form action={adminDeleteItem.bind(null, i.id)}>
                          <ConfirmButton className="btn btn-ghost btn-sm text-stop" message={`Esborrar ${i.ref}? No es pot desfer.`}>Esborrar</ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.items.length === 0 && <p className="p-6 text-muted">No hi ha objectes en aquest estat.</p>}
          </div>
        </section>
      )}

      {vista === "reclamacions" && (
        <section className="mt-6 space-y-4">
          {data.claims.length === 0 && <p className="border border-dashed border-ink p-6 text-muted">No hi ha sol·licituds pendents.</p>}
          {data.claims.map((c) => (
            <article key={c.id} className="grid border border-ink bg-white md:grid-cols-2">
              <div className="p-5">
                <p className="text-sm text-muted">Sol·licitud de</p>
                <p className="font-semibold">{c.name}</p>
                <p className="mt-1 text-sm">{[c.email, c.phone].filter(Boolean).join(", ")}</p>
                <p className="mt-3 whitespace-pre-line">{c.proof}</p>
                <div className="mt-4 flex gap-2">
                  <form action={adminSetClaim.bind(null, c.id, "acceptada")}><SubmitButton className="btn btn-sm">Acceptar</SubmitButton></form>
                  <form action={adminSetClaim.bind(null, c.id, "rebutjada")}><SubmitButton className="btn btn-ghost btn-sm">Rebutjar</SubmitButton></form>
                </div>
              </div>
              <div className="border-t border-ink bg-paper p-5 md:border-l md:border-t-0">
                <p className="text-sm text-muted">Objecte</p>
                <p className="font-semibold">
                  {c.itemTitle} <Link href={A(`/objecte/${c.itemRef}`)} className="ref link text-xs">{c.itemRef}</Link>
                </p>
                <p className="mt-3 text-sm text-muted">Detalls privats per comparar</p>
                <p className="whitespace-pre-line">{c.privateDetails || "Sense detalls privats."}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      {vista === "suport" && (
        <section className="mt-6 space-y-4">
          {data.support.length === 0 && <p className="border border-dashed border-ink p-6 text-muted">No hi ha missatges.</p>}
          {data.support.map((s) => (
            <article key={s.id} className={`border border-ink p-5 ${s.status === "obert" ? "bg-white" : "bg-paper text-ink-3"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  <span className="font-semibold">{s.name}</span>{" "}
                  <a className="link" href={`mailto:${s.email}`}>{s.email}</a>
                </p>
                <span className="text-sm text-muted">{formatDate(s.createdAt, lang)}</span>
              </div>
              <p className="mt-1 text-sm">
                {s.topic === "sense-proves" ? "Sense proves" : s.topic === "reclamacio" ? "Reclamació" : s.topic === "objecte-incorrecte" ? "Objecte incorrecte" : "Altres"}
                {s.itemRef && <> · <Link className="ref link text-xs" href={A(`/objecte/${s.itemRef}`)}>{s.itemRef}</Link></>}
              </p>
              <p className="mt-3 whitespace-pre-line">{s.message}</p>
              <form action={adminCloseSupport.bind(null, s.id, s.status !== "obert")} className="mt-4">
                <SubmitButton className="btn btn-ghost btn-sm">{s.status === "obert" ? "Marcar com a resolt" : "Reobrir"}</SubmitButton>
              </form>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
