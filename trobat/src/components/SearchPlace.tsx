"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { LocationSearch, type Place } from "./LocationSearch";

/** Filtre «on l'has perdut»: adreça, poble o ubicació, i distància. */
export function SearchPlace({ initial, radius, radii }: { initial: Place | null; radius: number; radii: number[] }) {
  const { t } = useI18n();
  const [place, setPlace] = useState<Place | null>(initial);
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="f-loc" className="field-label">{t.search.where}</label>
        <LocationSearch id="f-loc" compact defaultValue={initial} onChange={setPlace} names={{ label: "lloc", lat: "lat", lon: "lon", code: "m" }} />
      </div>
      {place && (
        <fieldset>
          <legend className="mb-1 text-sm text-muted">{t.search.radius}</legend>
          <div className="grid grid-cols-4 gap-px border border-ink bg-ink">
            {radii.map((r) => (
              <label key={r} className="cursor-pointer bg-white py-2 text-center text-sm has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt">
                <input type="radio" name="radi" value={r} defaultChecked={r === radius} className="sr-only" />
                {r} km
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
