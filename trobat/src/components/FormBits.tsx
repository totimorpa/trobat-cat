"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children, className = "btn", pendingText }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? pendingText ?? "…" : children}
    </button>
  );
}

/** Camp trampa per a bots: invisible per a persones. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        —
        <input type="text" name="web" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function FieldError({ msg, id }: { msg?: string; id?: string }) {
  if (!msg) return null;
  return (
    <span id={id} className="field-error" role="alert">
      {msg}
    </span>
  );
}

export function FormAlert({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <div role="alert" className="border-l-4 border-stop bg-white px-4 py-3 text-stop">
      {error}
    </div>
  );
}
