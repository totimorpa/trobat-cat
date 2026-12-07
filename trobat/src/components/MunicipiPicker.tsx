"use client";

import { useId, useMemo, useRef, useState } from "react";
import { MUNICIPIS, municipi, normalize, provincia } from "@/lib/catalog";

/**
 * Selector de municipi amb cerca (combobox accessible).
 * Desa el codi INE en un camp ocult amb el nom indicat.
 */
export function MunicipiPicker({
  name,
  defaultValue = "",
  province,
  invalid,
  placeholder = "Escriu el nom del municipi",
  id,
  onChange,
}: {
  name: string;
  defaultValue?: string;
  province?: string;
  invalid?: boolean;
  placeholder?: string;
  id?: string;
  onChange?: (code: string) => void;
}) {
  const auto = useId();
  const inputId = id ?? auto;
  const listId = `${inputId}-list`;
  const [code, setCode] = useState(defaultValue);
  const [text, setText] = useState(municipi(defaultValue)?.n ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const options = useMemo(() => {
    const q = normalize(text);
    const pool = province ? MUNICIPIS.filter((m) => m.p === province) : MUNICIPIS;
    if (!q) return pool.slice(0, 40);
    const starts = pool.filter((m) => normalize(m.n).startsWith(q));
    const contains = pool.filter((m) => !normalize(m.n).startsWith(q) && normalize(m.n).includes(q));
    return [...starts, ...contains].slice(0, 40);
  }, [text, province]);

  const choose = (c: string) => {
    setCode(c);
    setText(municipi(c)?.n ?? "");
    setOpen(false);
    onChange?.(c);
  };

  return (
    <div className="relative">
      <input type="hidden" name={name} value={code} />
      <input
        id={inputId}
        className="input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid || undefined}
        aria-activedescendant={open && options[active] ? `${listId}-${options[active].c}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(0);
          if (code) {
            setCode("");
            onChange?.("");
          }
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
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
            choose(options[active].c);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {open && options.length > 0 && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          className="absolute z-30 mt-px max-h-72 w-full overflow-auto border border-ink bg-white"
        >
          {options.map((m, i) => (
            <li
              key={m.c}
              id={`${listId}-${m.c}`}
              role="option"
              aria-selected={i === active}
              className={`flex cursor-pointer justify-between gap-3 px-3 py-2 ${i === active ? "bg-ink text-paper" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(m.c);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <span>{m.n}</span>
              <span className={`text-sm ${i === active ? "text-paper/60" : "text-muted"}`}>{provincia(m.p)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
