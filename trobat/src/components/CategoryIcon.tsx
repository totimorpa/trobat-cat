/** Icones de línia pròpies, traç recte (miter), en una retícula de 24. */
const P: Record<string, React.ReactNode> = {
  documentacio: (
    <>
      <path d="M3 5h18v14H3z" />
      <path d="M6 9h5v6H6zM14 10h4M14 14h4" />
    </>
  ),
  cartera: (
    <>
      <path d="M3 6h16v3h2v10H3z" />
      <path d="M15 12h6v4h-6z" />
    </>
  ),
  mobil: (
    <>
      <path d="M7 2h10v20H7z" />
      <path d="M11 18h2" />
    </>
  ),
  electronica: (
    <>
      <path d="M5 5h14v10H5z" />
      <path d="M2 18h20" />
    </>
  ),
  claus: (
    <>
      <path d="M3 9h7v6H3z" />
      <path d="M10 12h11M17 12v4M20 12v3" />
    </>
  ),
  bosses: (
    <>
      <path d="M4 8h16l-1 13H5z" />
      <path d="M8 8V4h8v4" />
    </>
  ),
  roba: (
    <>
      <path d="M8 3l4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1-3-4z" />
    </>
  ),
  joies: (
    <>
      <path d="M6 3h12l3 5-9 13L3 8z" />
      <path d="M3 8h18M9 3l3 5 3-5M12 8v13" />
    </>
  ),
  ulleres: (
    <>
      <path d="M2 10h8v6H2zM14 10h8v6h-8zM10 12h4" />
    </>
  ),
  altres: (
    <>
      <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
      <path d="M3 7l9 4 9-4M12 11v10" />
    </>
  ),
};

export function CategoryIcon({ id, className = "h-6 w-6" }: { id: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinejoin="miter"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {P[id] ?? P.altres}
    </svg>
  );
}
