"use client";

import { useState, useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";

const noop = () => () => {};

export function CopyLink({ path }: { path: string }) {
  const { t } = useI18n();
  const url = useSyncExternalStore(noop, () => window.location.origin + path, () => path);
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input readOnly value={url} className="input ref text-sm" aria-label={t.manage.linkAria} onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        className="btn"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setDone(true);
          setTimeout(() => setDone(false), 2500);
        }}
      >
        {done ? t.manage.copied : t.manage.copy}
      </button>
    </div>
  );
}

export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
