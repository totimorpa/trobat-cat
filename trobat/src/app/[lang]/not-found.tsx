"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/client";

export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <p className="ref text-sm text-muted">404</p>
      <h1 className="display mt-3 text-5xl md:text-7xl">{t.notFound.h1}</h1>
      <p className="mt-5 max-w-[50ch] text-ink-3">{t.notFound.text}</p>
      <div className="mt-8 flex gap-3">
        <Link href={href("/cerca")} className="btn">{t.notFound.search}</Link>
        <Link href={href("/")} className="btn btn-ghost">{t.notFound.home}</Link>
      </div>
    </div>
  );
}
