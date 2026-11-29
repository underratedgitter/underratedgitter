// Generates deterministic static hero + schematic SVGs in dark/light and desktop/mobile variants.
// Usage: node tools/build-assets.mjs
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import wawoff2 from "wawoff2";
import {
  ROOT_DIR,
  THEMES,
  arrowNE,
  cross,
  esc,
  hline,
  round,
  svgShell,
  vline,
} from "./lib/svg-kit.mjs";

const out = (name) => `${ROOT_DIR}assets/${name}`;

async function loadFont(filename) {
  const woff2 = readFileSync(`${ROOT_DIR}assets/fonts/${filename}`);
  const ttf = await wawoff2.decompress(woff2);
  return opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength));
}

const FONTS = {
  akira: await loadFont("akira-expanded.woff2"),
  serif: await loadFont("instrument-serif-normal-400-latin.woff2"),
  serifItalic: await loadFont("instrument-serif-italic-400-latin.woff2"),
};

/**
 * Serializes opentype.js path commands safely without opentype's buggy internal toPathData rounding
 * (which can emit NaN on certain Google Fonts float values).
 */
function commandsToPathData(commands, decimals = 1) {
  const fmt = (n) => {
    if (!Number.isFinite(n)) {
      throw new Error(`Non-finite path coordinate encountered: ${n}`);
    }
    const r = round(n, decimals);
    return Object.is(r, -0) ? "0" : String(r);
  };
  let outStr = "";
  let prevX = null;
  let prevY = null;
  for (const c of commands) {
    if (c.type === "M") {
      const sx = fmt(c.x);
      const sy = fmt(c.y);
      outStr += `M${sx} ${sy}`;
      prevX = sx;
      prevY = sy;
    } else if (c.type === "L") {
      const sx = fmt(c.x);
      const sy = fmt(c.y);
      if (sx !== prevX || sy !== prevY) {
        outStr += `L${sx} ${sy}`;
        prevX = sx;
        prevY = sy;
      }
    } else if (c.type === "Q") {
      const sx1 = fmt(c.x1);
      const sy1 = fmt(c.y1);
      const sx = fmt(c.x);
      const sy = fmt(c.y);
      outStr += `Q${sx1} ${sy1} ${sx} ${sy}`;
      prevX = sx;
      prevY = sy;
    } else if (c.type === "C") {
      const sx1 = fmt(c.x1);
      const sy1 = fmt(c.y1);
      const sx2 = fmt(c.x2);
      const sy2 = fmt(c.y2);
      const sx = fmt(c.x);
      const sy = fmt(c.y);
      outStr += `C${sx1} ${sy1} ${sx2} ${sy2} ${sx} ${sy}`;
      prevX = sx;
      prevY = sy;
    } else if (c.type === "Z") {
      outStr += "Z";
    }
  }
  return outStr;
}

/**
 * Outlines plain or *italic*-delimited text to combined SVG <path> data using charToGlyph + kerning.
 */
function outlineRichText(text, { x, y, fontSize, normalFont, italicFont, trackingEm = 0, wordSpaceEm = 0 }) {
  const segments = text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("*") && part.endsWith("*")
        ? { text: part.slice(1, -1), font: italicFont }
        : { text: part, font: normalFont },
    );

  let cursorX = x;
  const parts = [];

  for (const seg of segments) {
    const f = seg.font;
    const scale = fontSize / f.unitsPerEm;
    let prevGlyph = null;
    for (const ch of seg.text) {
      const glyph = f.charToGlyph(ch);
      if (prevGlyph) {
        cursorX += f.getKerningValue(prevGlyph, glyph) * scale;
      }
      if (ch !== " ") {
        const d = commandsToPathData(glyph.getPath(cursorX, y, fontSize).commands, 1);
        if (d) parts.push(d);
      }
      const extra = ch === " " ? wordSpaceEm * fontSize : trackingEm * fontSize;
      cursorX += (glyph.advanceWidth || 0) * scale + extra;
      prevGlyph = glyph;
    }
  }

  return { d: parts.join(""), endX: round(cursorX, 2) };
}

function measureRichText(text, opts) {
  return outlineRichText(text, { ...opts, x: 0, y: 0 }).endX;
}

// ---------- Topology Graph & CSS @keyframes Packets ----------

const TOPO_ROUTES = [
  { name: "r1", hops: ["a", "b", "c", "d", "e", "i"], dur: 6.2, delay: 0 },
  { name: "r2", hops: ["h", "g", "f", "i"], dur: 4.8, delay: -1.7 },
  { name: "r3", hops: ["a", "h", "g", "c", "f"], dur: 5.4, delay: -3.2 },
];
const TOPO_EDGES = ["ab", "bc", "cd", "de", "cf", "fg", "gh", "ha", "cg", "ei", "fi"];

function buildPacketKeyframes(nodes, routes) {
  const css = [];
  for (const r of routes) {
    const pts = r.hops.map((id) => nodes[id]);
    const segLens = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segLens.push(len);
      total += len;
    }
    const frames = [];
    const [sx, sy] = pts[0];
    frames.push(`0%{transform:translate(${round(sx)}px,${round(sy)}px);opacity:0}`);
    frames.push(`7%{transform:translate(${round(sx)}px,${round(sy)}px);opacity:1}`);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      acc += segLens[i - 1];
      const pct = round(7 + (acc / total) * 85, 1);
      frames.push(`${pct}%{transform:translate(${round(pts[i][0])}px,${round(pts[i][1])}px);opacity:1}`);
    }
    const [ex, ey] = pts[pts.length - 1];
    frames.push(`100%{transform:translate(${round(ex)}px,${round(ey)}px);opacity:0}`);
    css.push(`@keyframes pkt-${r.name}{${frames.join("")}}`);
  }
  return css.join("\n");
}

function topologySvg(t, nodes, maskId) {
  const edges = TOPO_EDGES.map(([u, v]) => {
    const [x1, y1] = nodes[u];
    const [x2, y2] = nodes[v];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t.faint}" stroke-width="0.9" stroke-opacity="0.65"/>`;
  }).join("");

  const nodeEls = Object.entries(nodes)
    .map(([id, [cx, cy]]) => {
      if (id === "c") {
        return `<circle class="hub-ring" cx="${cx}" cy="${cy}" r="10" fill="none" stroke="${t.fg}" stroke-width="0.9" stroke-opacity="0.45"/><circle cx="${cx}" cy="${cy}" r="3.6" fill="${t.fg}"/>`;
      }
      return `<circle cx="${cx}" cy="${cy}" r="3" fill="${t.bg}" stroke="${t.soft}" stroke-width="1.2"/>`;
    })
    .join("");

  const packets = TOPO_ROUTES.map(
    (r) => `<circle class="pkt pkt-${r.name}" cx="0" cy="0" r="3.1" fill="${t.fg}" opacity="0"/>`,
  ).join("");

  const wrapperAttr = maskId ? ` mask="url(#${maskId})"` : "";
  return `<g${wrapperAttr}>${edges}${nodeEls}${packets}</g>`;
}

// ---------- Hero Masthead (Desktop 846x472) ----------

const HERO_NODES_DESKTOP = {
  a: [408, 128],
  b: [502, 92],
  c: [586, 152],
  d: [684, 96],
  e: [778, 174],
  f: [642, 238],
  g: [516, 224],
  h: [414, 246],
  i: [754, 260],
};

function heroDesktop(theme) {
  const W = 846;
  const H = 472;
  const splitX = 226;
  const foldY = 314;

  const surajPath = outlineRichText("SURAJ", {
    x: 22,
    y: 178,
    fontSize: 78,
    normalFont: FONTS.akira,
    italicFont: FONTS.akira,
    trackingEm: 0.01,
  });
  const patelPath = outlineRichText("PATEL", {
    x: 112,
    y: 254,
    fontSize: 78,
    normalFont: FONTS.akira,
    italicFont: FONTS.akira,
    trackingEm: 0.01,
  });

  const stmt1 = outlineRichText("I build the *pipelines* that ship code,", {
    x: 252,
    y: 365,
    fontSize: 36,
    normalFont: FONTS.serif,
    italicFont: FONTS.serifItalic,
    wordSpaceEm: 0.04,
  });
  const stmt2 = outlineRichText("the *telemetry* that says it broke,", {
    x: 252,
    y: 408,
    fontSize: 36,
    normalFont: FONTS.serif,
    italicFont: FONTS.serifItalic,
    wordSpaceEm: 0.04,
  });
  const stmt3 = outlineRichText("and the *systems* that work out why.", {
    x: 252,
    y: 451,
    fontSize: 36,
    normalFont: FONTS.serif,
    italicFont: FONTS.serifItalic,
    wordSpaceEm: 0.04,
  });

  const extraCss = `
${buildPacketKeyframes(HERO_NODES_DESKTOP, TOPO_ROUTES)}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.22}}
@keyframes hub-pulse{0%{stroke-opacity:.55;r:5}100%{stroke-opacity:0;r:16}}
@media (prefers-reduced-motion: no-preference){
  .status-dot{animation:blink 2.4s ease-in-out infinite}
  .hub-ring{animation:hub-pulse 2.4s ease-out infinite}
  ${TOPO_ROUTES.map((r) => `.pkt-${r.name}{animation:pkt-${r.name} ${r.dur}s linear ${r.delay}s infinite}`).join("\n  ")}
}`;

  const defs = `
<linearGradient id="topo-fade-${theme}" x1="360" y1="0" x2="540" y2="0" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff" stop-opacity="0.08"/>
  <stop offset="1" stop-color="#fff" stop-opacity="1"/>
</linearGradient>
<mask id="topo-mask-${theme}"><rect x="350" y="52" width="496" height="262" fill="url(#topo-fade-${theme})"/></mask>`;

  return svgShell({
    width: W,
    height: H,
    theme,
    label:
      "Suraj Patel — DevOps, Cloud, SRE. Open to DevOps / cloud / SRE roles. I build the pipelines that ship code, the telemetry that says it broke, and the systems that work out why.",
    extraCss,
    defs,
    body: (t) => `
<!-- Right-side subtle dot matrix behind topology -->
<rect x="534" y="52" width="311" height="${foldY - 52}" fill="url(#dots-${theme})" opacity="0.65"/>

<!-- Top 3-column telemetry bar -->
<text class="mono dim" x="20" y="21" font-size="11">DISCIPLINE</text>
<text class="mono fg" x="20" y="39" font-size="11.5">DEVOPS · CLOUD · SRE</text>
${vline(t, splitX, 0, 52)}
<text class="mono dim" x="246" y="21" font-size="11">CURRENTLY</text>
<text class="mono fg" x="246" y="39" font-size="11.5">D-TECH SOLUTION INTEGRATORS</text>
${vline(t, 534, 0, 52)}
<text class="mono dim" x="554" y="21" font-size="11">BASED IN</text>
<text class="mono fg" x="554" y="39" font-size="11.5">BHARUCH, GUJARAT</text>
${hline(t, 52, 0, W)}
${cross(t, splitX, 52)}
${cross(t, 534, 52)}

<!-- Topology canvas -->
${vline(t, 534, 52, foldY, t.line)}
${topologySvg(t, HERO_NODES_DESKTOP, `topo-mask-${theme}`)}
<text class="mono dim" x="554" y="296" font-size="11">FIG. 01</text>
<text class="mono dim" x="826" y="296" font-size="11" text-anchor="end">REQUEST TOPOLOGY</text>

<!-- Status line + Akira Expanded hero lockup -->
<rect x="20" y="68" width="296" height="24" rx="12" fill="${t.chip}" stroke="${t.line}" stroke-width="1"/>
<circle class="status-dot" cx="33" cy="80" r="3.4" fill="${t.fg}"/>
<text class="mono fg" x="45" y="84" font-size="11">OPEN TO DEVOPS / CLOUD / SRE ROLES</text>

<path d="${surajPath.d}" fill="${t.fg}"/>
<path d="${patelPath.d}" fill="${t.fg}"/>

<!-- Statement band -->
${hline(t, foldY, 0, W)}
${vline(t, splitX, foldY, H)}
${cross(t, splitX, foldY)}
${cross(t, 534, foldY)}

<text class="mono dim" x="20" y="346" font-size="11">(00)  STATEMENT</text>
<text class="mono dim" x="20" y="450" font-size="11">THEPATELSURAJ.DEV</text>
${arrowNE(t, 162, 441, 8)}

<path d="${stmt1.d}" fill="${t.fg}"/>
<path d="${stmt2.d}" fill="${t.fg}"/>
<path d="${stmt3.d}" fill="${t.fg}"/>`,
  });
}

// ---------- Hero Masthead (Mobile 360x418) ----------

const HERO_NODES_MOBILE = {
  a: [204, 114],
  b: [248, 92],
  c: [278, 134],
  d: [316, 102],
  e: [344, 152],
  f: [292, 192],
  g: [240, 178],
  h: [198, 194],
  i: [336, 206],
};

function heroMobile(theme) {
  const W = 360;
  const H = 418;
  const foldY = 266;

  const surajPath = outlineRichText("SURAJ", {
    x: 16,
    y: 162,
    fontSize: 42,
    normalFont: FONTS.akira,
    italicFont: FONTS.akira,
    trackingEm: 0.01,
  });
  const patelPath = outlineRichText("PATEL", {
    x: 68,
    y: 204,
    fontSize: 42,
    normalFont: FONTS.akira,
    italicFont: FONTS.akira,
    trackingEm: 0.01,
  });

  const stmtLines = [
    "I build the *pipelines* that",
    "ship code, the *telemetry*",
    "that says it broke, and the",
    "*systems* that work out why.",
  ];
  const stmtPaths = stmtLines.map((line, idx) =>
    outlineRichText(line, {
      x: 16,
      y: 316 + idx * 24,
      fontSize: 23,
      normalFont: FONTS.serif,
      italicFont: FONTS.serifItalic,
      wordSpaceEm: 0.03,
    }).d,
  );

  const extraCss = `
${buildPacketKeyframes(HERO_NODES_MOBILE, TOPO_ROUTES)}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.22}}
@keyframes hub-pulse{0%{stroke-opacity:.55;r:4}100%{stroke-opacity:0;r:13}}
@media (prefers-reduced-motion: no-preference){
  .status-dot{animation:blink 2.4s ease-in-out infinite}
  .hub-ring{animation:hub-pulse 2.4s ease-out infinite}
  ${TOPO_ROUTES.map((r) => `.pkt-${r.name}{animation:pkt-${r.name} ${r.dur}s linear ${r.delay}s infinite}`).join("\n  ")}
}`;

  const defs = `
<linearGradient id="topo-mfade-${theme}" x1="170" y1="0" x2="265" y2="0" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff" stop-opacity="0.06"/>
  <stop offset="1" stop-color="#fff" stop-opacity="0.9"/>
</linearGradient>
<mask id="topo-mmask-${theme}"><rect x="170" y="64" width="190" height="202" fill="url(#topo-mfade-${theme})"/></mask>`;

  return svgShell({
    width: W,
    height: H,
    theme,
    label:
      "Suraj Patel — DevOps, Cloud, SRE. Open to DevOps / cloud / SRE roles. I build the pipelines that ship code, the telemetry that says it broke, and the systems that work out why.",
    extraCss,
    defs,
    body: (t) => `
<rect x="200" y="64" width="159" height="${foldY - 64}" fill="url(#dots-${theme})" opacity="0.55"/>

<!-- Top compact metadata row (>=13px at 360px -> >=11.1px on 390px phone) -->
<text class="mono dim" x="16" y="24" font-size="13">DEVOPS · CLOUD · SRE</text>
<text class="mono fg" x="16" y="46" font-size="13">BHARUCH, GUJARAT</text>
${vline(t, 200, 0, 64)}
<text class="mono dim" x="214" y="24" font-size="13">CURRENTLY</text>
<text class="mono fg" x="214" y="46" font-size="13">D-TECH INTERN</text>
${hline(t, 64, 0, W)}
${cross(t, 200, 64)}

<!-- Topology -->
${topologySvg(t, HERO_NODES_MOBILE, `topo-mmask-${theme}`)}

<!-- Status badge -->
<circle class="status-dot" cx="22" cy="89" r="3.6" fill="${t.fg}"/>
<text class="mono fg" x="34" y="94" font-size="13">OPEN TO DEVOPS / SRE ROLES</text>

<!-- Display name -->
<path d="${surajPath.d}" fill="${t.fg}"/>
<path d="${patelPath.d}" fill="${t.fg}"/>
<text class="mono dim" x="16" y="250" font-size="13">FIG. 01 · TOPOLOGY</text>
<text class="mono dim" x="344" y="250" font-size="13" text-anchor="end">THEPATELSURAJ.DEV</text>

<!-- Statement -->
${hline(t, foldY, 0, W)}
<text class="mono dim" x="16" y="289" font-size="13">(00) STATEMENT</text>
${stmtPaths.map((d) => `<path d="${d}" fill="${t.fg}"/>`).join("")}`,
  });
}

// ---------- Fig. 02 — Verification Before Release Schematic ----------

function figShipDesktop(theme) {
  const W = 846;
  const H = 296;

  const thesis = outlineRichText(
    "Verify every build in *CI*; keep runtime remediation *bounded* and *human-approved*.",
    {
      x: 20,
      y: 278,
      fontSize: 22,
      normalFont: FONTS.serif,
      italicFont: FONTS.serifItalic,
      wordSpaceEm: 0.03,
    },
  );

  // Carefully balanced 5-column pipeline inside [20..826]
  const trackA = [
    { x: 20, w: 112, title: "PR / PUSH", sub: "main · v* tag" },
    { x: 148, w: 152, title: "LINT · TYPE · TEST", sub: "Playwright · /api/ready" },
    { x: 316, w: 192, title: "SCAN · OIDC PLAN", sub: "CodeQL · Trivy · tflint" },
    { x: 524, w: 144, title: "TAG == VERSION", sub: "package.json · lipo" },
    { x: 684, w: 142, title: "RELEASE / SHIP", sub: "GHCR · DMG · VPS" },
  ];

  // Carefully balanced 4-column Aegis loop inside [20..826]
  const trackB = [
    { x: 20, w: 174, title: "METRICS · LOGS", sub: "Prom · Loki · z-score", dashed: false },
    { x: 218, w: 162, title: "CORRELATE", sub: "incident timeline", dashed: false },
    { x: 404, w: 186, title: "RUNBOOK CHECK", sub: "bounded allowlist", dashed: false },
    { x: 614, w: 212, title: "HUMAN APPROVAL", sub: "dry-run · verify · Aegis", dashed: true },
  ];

  const extraCss = `
@keyframes pulse-gate{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion: no-preference){
  .gate-dot{animation:pulse-gate 2.2s ease-in-out infinite}
}`;

  return svgShell({
    width: W,
    height: H,
    theme,
    label:
      "Fig. 02 — Verification before release: PR or push triggers lint/type/test, security scans and conditional OIDC plan, tag/binary checks, and release or VPS deploy; Aegis incident flow runs metrics/logs correlation and runbooks into a bounded human-approved fix.",
    extraCss,
    body: (t) => {
      const box = (b, y, h) => `
<rect x="${b.x}" y="${y}" width="${b.w}" height="${h}" fill="${b.dashed ? t.chip : t.bg}" stroke="${b.dashed ? t.fg : t.soft}" stroke-width="1"${b.dashed ? ' stroke-dasharray="4 3"' : ""}/>
<text class="mono fg" x="${b.x + 10}" y="${y + 22}" font-size="11">${esc(b.title)}</text>
<text class="mono dim" x="${b.x + 10}" y="${y + 40}" font-size="11">${esc(b.sub)}</text>`;

      const arrowRight = (x1, x2, y, dashed = false) =>
        `<line x1="${x1}" y1="${y}" x2="${x2 - 5}" y2="${y}" stroke="${dashed ? t.fg : t.dim}" stroke-width="1.1"${dashed ? ' stroke-dasharray="3 3"' : ""}/><path d="M${x2 - 6} ${y - 3.5}L${x2} ${y}L${x2 - 6} ${y + 3.5}Z" fill="${dashed ? t.fg : t.dim}"/>`;

      return `
<text class="mono dim" x="20" y="26" font-size="11">FIG. 02</text>
<text class="mono dim" x="826" y="26" font-size="11" text-anchor="end">VERIFICATION BEFORE RELEASE</text>
${hline(t, 40, 0, W)}

<!-- Track A: Delivery Pipeline -->
<text class="mono dim" x="20" y="64" font-size="11">DELIVERY GATE  ·  TERRAFORM / SOCIETYOS / MAILROOM / DRIFT / PORTFOLIO</text>
${trackA.map((b) => box(b, 76, 54)).join("")}
${trackA
  .slice(0, -1)
  .map((b, i) => arrowRight(b.x + b.w, trackA[i + 1].x, 103))
  .join("")}

${hline(t, 148, 20, W - 20)}

<!-- Track B: Incident Remediation Loop -->
<text class="mono dim" x="20" y="170" font-size="11">INCIDENT LOOP  ·  AEGIS DEMO SERVICE</text>
${trackB.map((b) => box(b, 182, 54)).join("")}
${trackB
  .slice(0, -1)
  .map((b, i) => arrowRight(b.x + b.w, trackB[i + 1].x, 209, trackB[i + 1].dashed))
  .join("")}
<circle class="gate-dot" cx="808" cy="197" r="3.2" fill="${t.fg}"/>

${hline(t, 250, 0, W)}
<path d="${thesis.d}" fill="${t.fg}"/>`;
    },
  });
}

function figShipMobile(theme) {
  const W = 360;
  const H = 440;

  const t1 = outlineRichText("Verify in *CI*; keep remediation", {
    x: 16,
    y: 392,
    fontSize: 21,
    normalFont: FONTS.serif,
    italicFont: FONTS.serifItalic,
    wordSpaceEm: 0.03,
  });
  const t2 = outlineRichText("*bounded* and *human-approved*.", {
    x: 16,
    y: 416,
    fontSize: 21,
    normalFont: FONTS.serif,
    italicFont: FONTS.serifItalic,
    wordSpaceEm: 0.03,
  });

  const rowsA = [
    ["01  PR / PUSH", "lint · Playwright · /api/ready"],
    ["02  SCAN · OIDC", "CodeQL · Trivy · tflint"],
    ["03  TAG == VER", "package.json · lipo · GHCR · DMG"],
  ];
  const rowsB = [
    ["04  TELEMETRY", "Prom · Loki · runbook correlation"],
    ["05  APPROVAL", "allowlist · dry-run · human gate"],
  ];

  const extraCss = `
@keyframes pulse-gate{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion: no-preference){
  .gate-dot{animation:pulse-gate 2.2s ease-in-out infinite}
}`;

  return svgShell({
    width: W,
    height: H,
    theme,
    label:
      "Fig. 02 — Verification before release: CI checks, security scans, tag checks, and bounded human-approved incident remediation.",
    extraCss,
    body: (t) => `
<text class="mono dim" x="16" y="25" font-size="13">FIG. 02</text>
<text class="mono dim" x="344" y="25" font-size="13" text-anchor="end">HOW IT SHIPS</text>
${hline(t, 40, 0, W)}

<text class="mono dim" x="16" y="64" font-size="13">DELIVERY GATE</text>
${rowsA
  .map(([k, v], i) => {
    const y = 74 + i * 54;
    return `<rect x="16" y="${y}" width="328" height="46" fill="${t.bg}" stroke="${t.soft}" stroke-width="1"/>
<text class="mono fg" x="26" y="${y + 20}" font-size="13">${esc(k)}</text>
<text class="mono dim" x="26" y="${y + 38}" font-size="13">${esc(v)}</text>`;
  })
  .join("")}

<text class="mono dim" x="16" y="254" font-size="13">AEGIS INCIDENT GATE</text>
${rowsB
  .map(([k, v], i) => {
    const y = 264 + i * 54;
    const dashed = i === 1;
    return `<rect x="16" y="${y}" width="328" height="46" fill="${dashed ? t.chip : t.bg}" stroke="${dashed ? t.fg : t.soft}" stroke-width="1"${dashed ? ' stroke-dasharray="4 3"' : ""}/>
<text class="mono fg" x="26" y="${y + 20}" font-size="13">${esc(k)}</text>
<text class="mono dim" x="26" y="${y + 38}" font-size="13">${esc(v)}</text>`;
  })
  .join("")}
<circle class="gate-dot" cx="330" cy="332" r="3.4" fill="${t.fg}"/>

${hline(t, 368, 0, W)}
<path d="${t1.d}" fill="${t.fg}"/>
<path d="${t2.d}" fill="${t.fg}"/>`,
  });
}

for (const theme of Object.keys(THEMES)) {
  writeFileSync(out(`hero-${theme}.svg`), heroDesktop(theme));
  writeFileSync(out(`hero-mobile-${theme}.svg`), heroMobile(theme));
  writeFileSync(out(`fig-ship-${theme}.svg`), figShipDesktop(theme));
  writeFileSync(out(`fig-ship-mobile-${theme}.svg`), figShipMobile(theme));
}

console.log(
  `assets written (desktop width 846, mobile width 360; sample measure: ${measureRichText("SURAJ", {
    fontSize: 78,
    normalFont: FONTS.akira,
    italicFont: FONTS.akira,
  })}px)`,
);
