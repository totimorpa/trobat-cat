import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ItemCard } from "@/components/ItemCard";
import { SearchPlace } from "@/components/SearchPlace";
import { CATEGORY_IDS, PROVINCIES, municipi, provincia } from "@/lib/catalog";
import { isDemoMode } from "@/lib/demo";
import { PAGE_SIZE, findRef, searchItems, type SearchFilters } from "@/lib/queries";
import { getDict, href, isLang, type Lang } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/cerca">): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLang(lang) ? lang : "ca");
  return { title: t.meta.search };
}

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const RADII = [1, 3, 10, 25];

type F = SearchFilters & { lloc?: string; lat?: string; lon?: string; m?: string; radi?: string };

function parse(sp: SP): F {
  const lat = Number(one(sp.lat));
  const lon = Number(one(sp.lon));
  const radi = RADII.includes(Number(one(sp.radi))) ? Number(one(sp.radi)) : 3;
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lon) && one(sp.lat) !== "" && one(sp.lon) !== "";
  return {
    q: one(sp.q).slice(0, 80),
    categoria: one(sp.categoria),
    provincia: one(sp.provincia),
    municipi: one(sp.municipi),
    des: one(sp.des),
    fins: one(sp.fins),
    retornats: one(sp.retornats) === "1",
    pagina: Number(one(sp.pagina)) || 1,
    near: hasPoint ? { lat, lon, km: radi, code: one(sp.m) || undefined } : null,
    lloc: one(sp.lloc).slice(0, 200),
    lat: one(sp.lat),
    lon: one(sp.lon),
    m: one(sp.m),
    radi: String(radi),
  };
}

function hrefWith(lang: Lang, f: F, patch: Record<string, string | undefined>) {
  const base: Record<string, string> = {
    q: f.q ?? "",
    categoria: f.categoria ?? "",
    provincia: f.provincia ?? "",
    municipi: f.municipi ?? "",
    lloc: f.near ? f.lloc ?? "" : "",
    lat: f.near ? f.lat ?? "" : "",
    lon: f.near ? f.lon ?? "" : "",
    m: f.near ? f.m ?? "" : "",
    radi: f.near ? f.radi ?? "" : "",
    des: f.des ?? "",
    fins: f.fins ?? "",
    retornats: f.retornats ? "1" : "",
  };
  for (const [k, v] of Object.entries(patch)) base[k] = v ?? "";
  const qs = new URLSearchParams(Object.entries(base).filter(([, v]) => v));
  const s = qs.toString();
  return href(lang, s ? `/cerca?${s}` : "/cerca");
}

export default async function CercaPage({ params, searchParams }: PageProps<"/[lang]/cerca">) {
  const { lang: l } = await params;
  const lang: Lang = isLang(l) ? l : "ca";
  return (
    <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-10 md:px-8">
      <h1 className="display text-5xl md:text-6xl">{getDict(lang).search.h1}</h1>
      <Suspense fallback={<div className="mt-10 h-[600px] bg-paper-2" />}>
        <Results lang={lang} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ lang, searchParams }: { lang: Lang; searchParams: Promise<SP> }) {
  await connection();
  const t = getDict(lang);
  const s = t.search;
  const f = parse(await searchParams);
  const demo = await isDemoMode();

  // Si algú enganxa una referència, el portem directament a la fitxa
  if (f.q && /^trb-[a-z0-9]{6}$/i.test(f.q.trim())) {
    const ref = await findRef(f.q.trim(), demo);
    if (ref) redirect(href(lang, `/objecte/${ref}`));
  }

  const { items, total, page } = await searchItems({ ...f, demo });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const dmy = (d: string) => d.split("-").reverse().join("/");

  const chips: { label: string; href: string }[] = [];
  if (f.q) chips.push({ label: `«${f.q}»`, href: hrefWith(lang, f, { q: "" }) });
  if (f.categoria) chips.push({ label: t.cat[f.categoria] ?? f.categoria, href: hrefWith(lang, f, { categoria: "" }) });
  if (f.near) chips.push({ label: s.chipNear(f.lloc?.split(",")[0] || municipi(f.m ?? "")?.n || "", f.near.km), href: hrefWith(lang, f, { lloc: "", lat: "", lon: "", m: "", radi: "" }) });
  else if (f.municipi) chips.push({ label: municipi(f.municipi)?.n ?? f.municipi, href: hrefWith(lang, f, { municipi: "" }) });
  else if (f.provincia) chips.push({ label: s.chipProv(provincia(f.provincia)), href: hrefWith(lang, f, { provincia: "" }) });
  if (f.des) chips.push({ label: s.chipFrom(dmy(f.des)), href: hrefWith(lang, f, { des: "" }) });
  if (f.fins) chips.push({ label: s.chipTo(dmy(f.fins)), href: hrefWith(lang, f, { fins: "" }) });
  if (f.retornats) chips.push({ label: s.chipReturned, href: hrefWith(lang, f, { retornats: "" }) });

  const initialPlace =
    f.near && f.lat && f.lon
      ? { label: f.lloc?.split(",")[0] || municipi(f.m ?? "")?.n || "", detail: f.lloc?.split(",").slice(1).join(",").trim() ?? "", lat: Number(f.lat), lon: Number(f.lon), code: f.m ?? "", muni: municipi(f.m ?? "")?.n ?? "" }
      : f.municipi && municipi(f.municipi)
        ? { label: municipi(f.municipi)!.n, detail: provincia(f.municipi.slice(0, 2)), lat: municipi(f.municipi)!.y, lon: municipi(f.municipi)!.x, code: f.municipi, muni: municipi(f.municipi)!.n }
        : null;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-12">
      {/* Filtres */}
      <form
        id="filtres"
        action={href(lang, "/cerca")}
        className="order-2 scroll-mt-6 space-y-5 self-start border border-ink bg-white p-5 lg:order-none lg:sticky lg:top-6 lg:col-span-3"
        role="search"
      >
        <div>
          <label htmlFor="f-q" className="field-label">{s.what}</label>
          <input id="f-q" name="q" defaultValue={f.q} className="input" placeholder={s.whatPh} />
        </div>
        <div>
          <label htmlFor="f-cat" className="field-label">{s.category}</label>
          <select id="f-cat" name="categoria" defaultValue={f.categoria} className="input">
            <option value="">{s.all}</option>
            {CATEGORY_IDS.map((c) => (
              <option key={c} value={c}>{t.cat[c]}</option>
            ))}
          </select>
        </div>
        <SearchPlace initial={initialPlace} radius={f.near?.km ?? 3} radii={RADII} />
        <div>
          <label htmlFor="f-prov" className="field-label">{s.province}</label>
          <select id="f-prov" name="provincia" defaultValue={f.provincia} className="input">
            <option value="">{s.allCat}</option>
            {PROVINCIES.map((p) => (
              <option key={p.code} value={p.code}>{p.name}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="field-label">{s.date}</legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm">
              <span className="mb-1 block text-muted">{s.from}</span>
              <input type="date" name="des" defaultValue={f.des} className="input px-2" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">{s.to}</span>
              <input type="date" name="fins" defaultValue={f.fins} className="input px-2" />
            </label>
          </div>
        </fieldset>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="retornats" value="1" defaultChecked={f.retornats} className="h-4 w-4 accent-ink" />
          {s.returned}
        </label>
        <div className="flex gap-2 pt-1">
          <button type="submit" className="btn flex-1">{s.apply}</button>
          <Link href={href(lang, "/cerca")} className="btn btn-ghost">{s.clear}</Link>
        </div>
      </form>

      {/* Resultats */}
      <section className="order-1 lg:order-none lg:col-span-9" aria-live="polite">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ink pb-4">
          <a href="#filtres" className="btn btn-ghost btn-sm lg:hidden">{s.filter}</a>
          <p className="text-lg">
            <strong className="font-semibold">{t.objects(total)}</strong>
            {!f.retornats && ` ${s.toCollect}`}
          </p>
          {chips.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="inline-flex items-center gap-2 bg-ink px-2.5 py-1 text-sm text-paper hover:bg-ink-3"
              aria-label={s.remove(c.label)}
            >
              {c.label}
              <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" /></svg>
            </Link>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 border border-dashed border-ink p-8">
            <h2 className="condensed text-2xl font-bold">{s.emptyTitle}</h2>
            <ul className="mt-4 list-[square] space-y-1.5 pl-5 text-ink-3">
              {s.emptyTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <p className="mt-5 text-ink-3">
              {s.emptyMore}{" "}
              <Link href={href(lang, "/suport?tema=altres")} className="link">{s.emptyLink}</Link>.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((i) => (
              <ItemCard key={i.id} item={i} lang={lang} />
            ))}
          </div>
        )}

        {pages > 1 && (
          <nav aria-label={s.pages} className="mt-10 flex items-center justify-between border-t border-ink pt-5">
            {page > 1 ? <Link className="btn btn-ghost" href={hrefWith(lang, f, { pagina: String(page - 1) })}>{s.prev}</Link> : <span />}
            <span className="text-sm text-muted">{s.page(page, pages)}</span>
            {page < pages ? <Link className="btn btn-ghost" href={hrefWith(lang, f, { pagina: String(page + 1) })}>{s.next}</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
