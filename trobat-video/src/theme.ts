import { staticFile } from "remotion";

export const C = {
  paper: "#f3f4f1",
  paper2: "#e8eae5",
  ink: "#0e1b2c",
  ink2: "#1b2b40",
  ink3: "#2a3c55",
  signal: "#ffb400",
  cobalt: "#2340e6",
  go: "#0f7b55",
  muted: "#5a6473",
  stop: "#c8102e",
};

export const FPS = 30;

export const fontCss = `
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${staticFile("fonts/archivo-latin.woff2")}) format("woff2");unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${staticFile("fonts/archivo-latin-ext.woff2")}) format("woff2");unicode-range:U+0100-02BA,U+02BD-02FF,U+1E00-1EFF,U+A720-A7FF}
@font-face{font-family:Martian;font-weight:100 800;font-stretch:75% 112.5%;src:url(${staticFile("fonts/martian-latin.woff2")}) format("woff2");unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Martian;font-weight:100 800;font-stretch:75% 112.5%;src:url(${staticFile("fonts/martian-latin-ext.woff2")}) format("woff2");unicode-range:U+0100-02BA,U+02BD-02FF}
`;

export const display: React.CSSProperties = {
  fontFamily: "Archivo",
  fontStretch: "72%",
  fontWeight: 760,
  letterSpacing: "-0.01em",
  lineHeight: 0.95,
};
export const mono: React.CSSProperties = { fontFamily: "Martian", fontStretch: "90%" };
