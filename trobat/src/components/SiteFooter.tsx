import { Suspense } from "react";
import { LogoMark } from "./Logo";
import { DemoToggle } from "./DemoBanner";
import { getDict, type Lang } from "@/i18n/dict";

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-6 text-sm md:px-8">
        <div className="flex items-center gap-3">
          <LogoMark className="h-6 w-6" />
          <span className="text-paper/70">© {t.footer.year} trobat.cat</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="https://www.instagram.com/trobat.cat" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-paper/80 hover:text-signal">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <rect x="3" y="3" width="18" height="18" />
              <circle cx="12" cy="12" r="4" />
              <rect x="16.5" y="5.5" width="2" height="2" fill="currentColor" stroke="none" />
            </svg>
            @trobat.cat
          </a>
          <a href="https://trobat.cat" className="text-paper/80 hover:text-signal">trobat.cat</a>
          <Suspense fallback={null}>
            <DemoToggle lang={lang} />
          </Suspense>
        </div>
      </div>
    </footer>
  );
}
