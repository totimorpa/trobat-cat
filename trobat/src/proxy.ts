import { NextResponse, type NextRequest } from "next/server";

/**
 * Idiomes: el català va sense prefix (/cerca), el castellà i l'anglès amb prefix (/es/cerca, /en/cerca).
 * Internament totes les pàgines viuen a /[lang]/..., així que reescrivim les rutes sense prefix a /ca/...
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (first === "es" || first === "en") return NextResponse.next();
  if (first === "ca") {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/^\/ca/, "") || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/ca${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api|_next|geo|video|social|icon|apple-icon|favicon|robots.txt|sitemap.xml|.*\\..*).*)"],
};
