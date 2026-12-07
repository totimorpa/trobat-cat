export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  // Una etiqueta de custòdia: cantonada tallada i forat per al cordill
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M2 6h20l8 8v12H2z" fill="var(--color-signal)" />
      <rect x="21.5" y="16.5" width="4" height="4" fill="var(--color-ink)" />
      <path d="M6 13h10M6 18h7" stroke="var(--color-ink)" strokeWidth="2" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[1.45rem] font-[780] leading-none tracking-[-0.01em]" style={{ fontStretch: "70%" }}>
        trobat<span className="text-muted">.cat</span>
      </span>
    </span>
  );
}
