import Link from "next/link";
import type { PublicItem } from "@/lib/queries";
import { daysAgo, municipi } from "@/lib/catalog";
import { getDict, href, type Lang } from "@/i18n/dict";
import { ItemPhoto } from "./ItemPhoto";
import { StatusBadge } from "./StatusBadge";

export function ItemCard({ item, lang }: { item: PublicItem & { km?: number | null }; lang: Lang }) {
  const t = getDict(lang);
  const m = municipi(item.municipalityCode);
  return (
    <Link
      href={href(lang, `/objecte/${item.ref}`)}
      className="tag-cut group flex flex-col border border-ink bg-white outline-offset-4 transition-colors hover:bg-ink hover:text-paper"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-ink">
        <ItemPhoto url={item.photoUrl} category={item.category} alt={item.title} noPhoto={t.noPhoto} />
        {item.status !== "custodiat" && <StatusBadge status={item.status} lang={lang} className="absolute left-0 top-0" />}
        {item.km != null && (
          <span className="ref absolute bottom-0 right-0 bg-ink px-2 py-1 text-[0.7rem] text-paper">{t.km(item.km)}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="ref text-[0.72rem] text-muted group-hover:text-paper/60">{item.ref}</span>
        <h3 className="condensed mt-1 text-lg font-semibold leading-snug">{item.title}</h3>
        <dl className="mt-auto grid grid-cols-2 gap-x-3 pt-4 text-sm">
          <dt className="sr-only">{t.item.muni}</dt>
          <dd className="truncate">{m?.n ?? "—"}</dd>
          <dt className="sr-only">{t.item.found}</dt>
          <dd className="text-right text-muted group-hover:text-paper/60">{t.time.found(daysAgo(item.foundOn, lang))}</dd>
        </dl>
      </div>
    </Link>
  );
}
