"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Wordmark } from "./Logo";
import { useI18n } from "@/i18n/client";
import { LANGS, href as hrefFor } from "@/i18n/dict";

function LangLinks({ bare }: { bare: string }) {
  const { t, lang } = useI18n();
  return (
    <div className="flex items-center gap-px" aria-label={t.nav.language} role="group">
      {LANGS.map((l) => (
        <Link
          key={l}
          href={hrefFor(l, bare)}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          className={`ref px-2 py-1 text-[0.72rem] uppercase ${l === lang ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}

function LangSwitchCurrent() {
  const pathname = usePathname();
  return <LangLinks bare={pathname.replace(/^\/(es|en|ca)(?=\/|$)/, "") || "/"} />;
}

export function SiteHeader() {
  const { t, href } = useI18n();
  const nav = [
    { href: href("/cerca"), label: t.nav.search },
    { href: href("/com-funciona"), label: t.nav.how },
    { href: href("/suport"), label: t.nav.support },
  ];
  const langs = (
    <Suspense fallback={<LangLinks bare="/" />}>
      <LangSwitchCurrent />
    </Suspense>
  );
  return (
    <header className="border-b border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-5 md:px-8">
        <Link href={href("/")} aria-label={t.nav.home}>
          <Wordmark />
        </Link>
        <nav aria-label={t.nav.main} className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="px-3 py-2 font-medium hover:bg-paper-2">
              {n.label}
            </Link>
          ))}
          <div className="mx-3">{langs}</div>
          <Link href={href("/reportar")} className="btn btn-signal">
            {t.nav.found}
          </Link>
        </nav>
        <div className="flex items-center gap-3 lg:hidden">
          {langs}
          <details className="relative">
            <summary className="btn btn-ghost btn-sm list-none [&::-webkit-details-marker]:hidden">{t.nav.menu}</summary>
            <div className="absolute right-0 z-50 mt-2 flex w-64 flex-col border border-ink bg-paper p-2">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="px-3 py-3 font-medium hover:bg-paper-2">
                  {n.label}
                </Link>
              ))}
              <Link href={href("/reportar")} className="btn btn-signal mt-2">
                {t.nav.found}
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
