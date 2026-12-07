import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Archivo, Martian_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DemoBanner } from "@/components/DemoBanner";
import { I18nProvider } from "@/i18n/client";
import { LANGS, getDict, href, isLang } from "@/i18n/dict";
import "../globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const martian = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-martian", display: "swap" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL("https://trobat.cat"),
    title: { default: t.meta.title, template: "%s — trobat.cat" },
    description: t.meta.description,
    alternates: {
      canonical: href(lang, "/"),
      languages: { ca: "/", es: "/es", en: "/en" },
    },
    openGraph: { siteName: "trobat.cat", locale: lang, type: "website" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} className={`${archivo.variable} ${martian.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <I18nProvider lang={lang}>
          <a href="#contingut" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-signal focus:p-3">
            {t.nav.skip}
          </a>
          <Suspense fallback={null}>
            <DemoBanner lang={lang} />
          </Suspense>
          <SiteHeader />
          <main id="contingut" className="flex-1">
            {children}
          </main>
          <SiteFooter lang={lang} />
        </I18nProvider>
      </body>
    </html>
  );
}
