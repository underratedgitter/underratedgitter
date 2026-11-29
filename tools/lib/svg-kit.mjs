import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT_DIR = fileURLToPath(new URL("../..", import.meta.url));

export const THEMES = {
  dark: {
    bg: "#000000",
    fg: "#ffffff",
    soft: "#d4d4d4",
    dim: "#8c8c8c",
    faint: "#525252",
    line: "#262626",
    border: "#30363d",
    dot: "#222222",
    chip: "#0c0c0c",
    pillBg: "#ffffff",
    pillFg: "#000000",
  },
  light: {
    bg: "#ffffff",
    fg: "#000000",
    soft: "#333333",
    dim: "#595959",
    faint: "#9a9a9a",
    line: "#e5e5e5",
    border: "#d0d7de",
    dot: "#dcdcdc",
    chip: "#f6f8fa",
    pillBg: "#000000",
    pillFg: "#ffffff",
  },
};

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function round(n, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

let cachedMonoBase64 = null;
export function getMonoFontBase64() {
  if (!cachedMonoBase64) {
    cachedMonoBase64 = readFileSync(`${ROOT_DIR}assets/fonts/geist-mono-normal-400-latin.woff2`).toString("base64");
  }
  return cachedMonoBase64;
}

export function monoFontFaceCss() {
  return `@font-face{font-family:'Geist Mono';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,${getMonoFontBase64()}) format('woff2');}`;
}

export const hline = (t, y, x1 = 0, x2 = 846, stroke = t.line) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${stroke}" stroke-width="1"/>`;

export const vline = (t, x, y1, y2, stroke = t.line) =>
  `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${stroke}" stroke-width="1"/>`;

export const frame = (t, w, h) =>
  `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${t.border}" stroke-width="1"/>`;

export const cross = (t, x, y, s = 5, stroke = t.dim) =>
  `<path d="M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}" fill="none" stroke="${stroke}" stroke-width="1"/>`;

export const arrowNE = (t, x, y, s = 9) =>
  `<path d="M${x} ${y + s}L${x + s} ${y}M${round(x + s * 0.25)} ${y}H${x + s}V${round(y + s * 0.75)}" fill="none" stroke="${t.dim}" stroke-width="1.2" stroke-linecap="square"/>`;

export function svgShell({ width, height, label, theme, extraCss = "", defs = "", body }) {
  const t = THEMES[theme];
  const css = `${monoFontFaceCss()}
.mono{font-family:'Geist Mono',ui-monospace,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;letter-spacing:.07em}
.fg{fill:${t.fg}}.soft{fill:${t.soft}}.dim{fill:${t.dim}}.faint{fill:${t.faint}}
${extraCss}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${css}</style>
<defs>
<pattern id="dots-${theme}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="0.9" fill="${t.dot}"/></pattern>
${defs}
</defs>
<rect width="${width}" height="${height}" fill="${t.bg}"/>
${body(t)}
${frame(t, width, height)}
</svg>
`;
}
