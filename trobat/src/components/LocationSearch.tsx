"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";

export type Place = { label: string; detail: string; lat: number; lon: number; code: string; muni: string };

/**
 * Cercador d'adreces amb autocompletat (OpenStreetMap / Photon) i botó d'ubicació.
 * Escriu els valors triats en camps ocults amb els noms que li passem.
 */
export function LocationSearch({
  id,
  names,
  defaultValue,
  invalid,
  onChange,
  onText,
  compact,
  placeholder,
}: {
  id?: string;
  names?: { label?: string; lat?: string; lon?: string; code?: string };
  defaultValue?: Place | null;
  invalid?: boolean;
  onChange?: (p: Place | null) => void;
  /** Text escrit encara que no s'hagi triat cap resultat */
  onText?: (t: string) => void;
  compact?: boolean;
  placeholder?: string;
}) {
  const { t, lang } = useI18n();
  const auto = useId();
  const inputId = id ?? auto;
  const listId = `${inputId}-list`;
  const [value, setValue] = useState<Place | null>(defaultValue ?? null);
  const [text, setText] = useState("");
  const [options, setOptions] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<"" | "searching" | "none" | "locating" | "denied" | "outside">("");
  const ctrl = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Autocompletat amb un petit retard mentre s'escriu
  useEffect(() => {
    if (value || text.trim().length < 3) return;
    const timer = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setStatus("searching");
      try {
        const r = await fetch(`/api/llocs?q=${encodeURIComponent(text)}&lang=${lang}`, { signal: c.signal });
        const d = (await r.json()) as { places: Place[] };
        setOptions(d.places);
        setActive(0);
        setOpen(true);
        setStatus(d.places.length ? "" : "none");
      } catch (e) {
        if ((e as Error).name !== "AbortError") setStatus("none");
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [text, value, lang]);

  const choose = (p: Place | null) => {
    setValue(p);
    setOpen(false);
    setOptions([]);
    setStatus("");
    onChange?.(p);
    if (!p) setTimeout(() => inputRef.current?.focus(), 0);
  };

  const locate = () => {
    if (!navigator.geolocation) return setStatus("denied");
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch(`/api/llocs?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&lang=${lang}`);
          const d = (await r.json()) as { places: Place[] };
          if (d.places[0]) choose({ ...d.places[0], lat: pos.coords.latitude, lon: pos.coords.longitude });
          else setStatus("outside");
        } catch {
          setStatus("denied");
        }
      },
      () => setStatus("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const hidden = (
    <>
      {names?.label && <input type="hidden" name={names.label} value={value ? [value.label, value.detail].filter(Boolean).join(", ") : ""} />}
      {names?.lat && <input type="hidden" name={names.lat} value={value ? value.lat.toFixed(6) : ""} />}
      {names?.lon && <input type="hidden" name={names.lon} value={value ? value.lon.toFixed(6) : ""} />}
      {names?.code && <input type="hidden" name={names.code} value={value?.code ?? ""} />}
    </>
  );

  if (value) {
    return (
      <div className={`flex items-center justify-between gap-3 border-[1.5px] border-ink bg-white ${compact ? "min-h-12 px-3 py-2" : "min-h-14 px-4 py-2.5"}`}>
        {hidden}
        <div className="flex min-w-0 items-start gap-3">
          <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0" aria-hidden>
            <rect x="3" y="3" width="10" height="10" fill="var(--color-signal)" stroke="var(--color-ink)" />
          </svg>
          <div className="min-w-0">
            <p className="truncate font-medium">{value.label}</p>
            {value.detail && <p className="truncate text-sm text-muted">{value.detail}</p>}
          </div>
        </div>
        <button type="button" className="shrink-0 text-sm underline underline-offset-4" onClick={() => choose(null)}>
          {t.loc.change}
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {hidden}
      <div className="flex">
        <input
          ref={inputRef}
          id={inputId}
          className={`input ${compact ? "" : "min-h-14"}`}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          placeholder={placeholder ?? t.loc.placeholder}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onText?.(e.target.value);
            if (e.target.value.trim().length < 3) {
              setOptions([]);
              setOpen(false);
              setStatus("");
            }
          }}
          onFocus={() => options.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && open && options[active]) {
              e.preventDefault();
              choose(options[active]);
            } else if (e.key === "Escape") setOpen(false);
          }}
        />
        <button
          type="button"
          onClick={locate}
          className={`flex shrink-0 items-center justify-center border-[1.5px] border-l-0 border-ink bg-white px-3 hover:bg-paper-2 ${compact ? "" : "min-h-14"}`}
          title={t.loc.useMine}
          aria-label={t.loc.useMine}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="12" cy="12" r="6" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            <rect x="10.5" y="10.5" width="3" height="3" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </div>
      {open && options.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-px max-h-80 w-full overflow-auto border border-ink bg-white">
          {options.map((p, i) => (
            <li
              key={`${p.lat},${p.lon},${i}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`cursor-pointer px-3 py-2.5 ${i === active ? "bg-ink text-paper" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(p);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="block font-medium">{p.label}</span>
              {p.detail && <span className={`block text-sm ${i === active ? "text-paper/65" : "text-muted"}`}>{p.detail}</span>}
            </li>
          ))}
          <li className="border-t border-rule px-3 py-1.5 text-right text-[0.7rem] text-muted">{t.loc.attribution}</li>
        </ul>
      )}
      {status && status !== "searching" && (
        <p className="mt-1.5 text-sm text-muted" role="status">
          {status === "none" ? t.loc.none : status === "locating" ? t.loc.locating : status === "outside" ? t.loc.outside : t.loc.denied}
        </p>
      )}
    </div>
  );
}
