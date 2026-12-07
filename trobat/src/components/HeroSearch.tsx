"use client";

import { useI18n } from "@/i18n/client";
import { LocationSearch } from "./LocationSearch";

/** Cercador de la portada: què i, opcionalment, on (adreça o ubicació). */
export function HeroSearch() {
  const { t, href } = useI18n();
  return (
    <form action={href("/cerca")} role="search" className="mt-8 space-y-4">
      <div>
        <label htmlFor="q" className="field-label">
          {t.home.what}
        </label>
        <input id="q" name="q" className="input min-h-14 text-lg" placeholder={t.home.whatPh} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="on" className="field-label">
          {t.home.where}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <LocationSearch id="on" names={{ label: "lloc", lat: "lat", lon: "lon", code: "m" }} />
          </div>
          <button className="btn min-h-14 px-8 text-lg" type="submit">
            {t.home.search}
          </button>
        </div>
      </div>
    </form>
  );
}
