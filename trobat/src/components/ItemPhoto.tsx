import { CategoryIcon } from "./CategoryIcon";

/** Foto de l'objecte o, si no n'hi ha, una placa amb la icona de la categoria. */
export function ItemPhoto({
  url,
  category,
  alt,
  size = "card",
  noPhoto = "",
}: {
  url: string | null;
  category: string;
  alt: string;
  size?: "card" | "large";
  noPhoto?: string;
}) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} className="h-full w-full object-cover" loading="lazy" />;
  }
  return (
    <div className="grid-bg relative flex h-full w-full items-center justify-center bg-paper-2 text-ink-3">
      <CategoryIcon id={category} className={size === "large" ? "h-24 w-24" : "h-12 w-12"} />
      {noPhoto && <span className="absolute bottom-2 left-3 text-xs text-muted">{noPhoto}</span>}
    </div>
  );
}
