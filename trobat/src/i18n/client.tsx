"use client";

import { createContext, useContext } from "react";
import { getDict, href, type Lang } from "./dict";

const Ctx = createContext<Lang>("ca");

export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const lang = useContext(Ctx);
  return { lang, t: getDict(lang), href: (p: string) => href(lang, p) };
}
