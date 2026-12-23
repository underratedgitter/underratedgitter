// Draw the README artwork into assets/. Run: node scripts/build_art.mjs (needs opentype.js in node_modules).
// Text is baked to outlines because GitHub blocks web fonts inside SVG images.
import { writeFile } from "node:fs/promises";
import opentype from "opentype.js";

const ASSETS = new URL("../assets/", import.meta.url);
const THEMES = {
  light: { canvas: "#FAF9F5", surface: "#F4F1EA", ink: "#141413", muted: "#5F5D56", border: "#DEDCD1", rule: "#A3A095", accent: "#CC785C" },
  dark: { canvas: "#141413", surface: "#1C1C1A", ink: "#FAF9F5", muted: "#A9A79E", border: "#2E2E2B", rule: "#6B6962", accent: "#CC785C" },
};
const FONTS = {
  display: "Newsreader:opsz,wght@72,500",
  serif: "Newsreader:opsz,wght@24,500",
  sans: "Source+Sans+3:wght@400",
  mono: "Source+Code+Pro:wght@400",
};

async function loadFont(spec) {
  const css = await (await fetch("https://fonts.googleapis.com/css2?family=" + spec)).text();
  const url = css.match(/https:[^)]+\.ttf/)?.[0];
  if (!url) throw new Error("No TrueType file offered for " + spec);
  const font = opentype.parse(await (await fetch(url)).arrayBuffer());
  delete font.tables.gsub; // opentype.js throws on some of these fonts' substitutions; plain Latin text needs none.
  return font;
}
const fonts = Object.fromEntries(
  await Promise.all(Object.entries(FONTS).map(async ([name, spec]) => [name, await loadFont(spec)])),
);

// ---- drawing helpers ----
const widthOf = (s, font, size, track = 0) => fonts[font].getAdvanceWidth(s, size, { letterSpacing: track });

// Relative path data, rounded to 0.01. opentype.js's own toPathData() emits NaN for some coordinates.
function outline(commands) {
  let [x, y, startX, startY] = [0, 0, 0, 0];
  const round = (v) => {
    if (!Number.isFinite(v)) throw new Error("Non-finite glyph coordinate");
    return Math.round(v * 100);
  };
  const join = (values) => values.map((v, i) => (i && v >= 0 ? " " : "") + v / 100).join("");
  return commands
    .map((c) => {
      if (c.type === "Z") {
        [x, y] = [startX, startY];
        return "z";
      }
      const points = [[c.x1, c.y1], [c.x2, c.y2], [c.x, c.y]].filter(([px]) => px !== undefined).map((p) => p.map(round));
      const data = c.type.toLowerCase() + join(points.flatMap(([px, py]) => [px - x, py - y]));
      [x, y] = points.at(-1);
      if (c.type === "M") [startX, startY] = [x, y];
      return data;
    })
    .join("");
}

function text(s, x, y, { font = "sans", size = 16, fill, anchor = "start", track = 0 }) {
  const shift = { start: 0, middle: 0.5, end: 1 }[anchor] * widthOf(s, font, size, track);
  const d = outline(fonts[font].getPath(s, x - shift, y, size, { letterSpacing: track }).commands);
  return '<path fill="' + fill + '" d="' + d + '"/>';
}

function wrap(s, font, size, max) {
  const lines = [""];
  for (const word of s.split(" ")) {
    const next = (lines.at(-1) + " " + word).trim();
    if (widthOf(next, font, size) <= max) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

const paragraph = (s, x, y, max, leading, style) =>
  wrap(s, style.font ?? "sans", style.size, max).map((line, i) => text(line, x, y + i * leading, style)).join("");
const line = (x1, y1, x2, y2, stroke, width = 1) =>
  '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="' + stroke + '" stroke-width="' + width + '" fill="none"/>';
const path = (d, stroke, width = 1.25, { fill = "none", extra = "" } = {}) =>
  '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + width + '" fill="' + fill + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + "/>";
const dot = (x, y, r, fill, stroke = "none") =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.25"/>';
const rect = (x, y, w, h, fill, stroke = "none", r = 0) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '" stroke="' + stroke + '"/>';

const svg = (w, h, title, body) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h +
  '" role="img"><title>' + title + "</title>" + body + "</svg>\n";
const plate = (w, h, t, fill = t.canvas) => rect(0.5, 0.5, w - 1, h - 1, fill, t.border, 8);

// ---- hero ----
const PIPELINE = ["push", "tests and CSP gates", "health-checked rollout", "encrypted nightly backup", "a quiet night"];

function hero(t) {
  const [w, h, left, right, y] = [880, 424, 52, 828, 338];
  const stops = [left + 5, 212, 404, 610, right - 5];
  const head = { font: "display", size: 68, fill: t.ink, track: -0.018 };
  let out = plate(w, h, t);
  out += text("Suraj Patel", left, 70, { font: "serif", size: 23, fill: t.ink });
  out += text("DevOps, cloud and site reliability", right, 69, { size: 16, fill: t.muted, anchor: "end" });
  out += text("I like my deploys gated,", left - 3, 184, head) + text("backed up and boring.", left - 3, 256, head);
  out += line(stops[0], y, stops[4], y, t.rule);
  stops.forEach((x, i) => {
    const last = i === stops.length - 1;
    out += i === 0 ? dot(x, y, 4.5, t.canvas, t.ink) : last ? dot(x, y, 5, t.accent) : line(x, y - 9, x, y + 9, t.ink, 1.25);
    out += text(PIPELINE[i], i === 0 ? left : last ? right : x, y + 34, {
      font: "mono", size: 12, fill: t.muted, anchor: i === 0 ? "start" : last ? "end" : "middle",
    });
  });
  return svg(w, h, "Suraj Patel. DevOps, cloud and site reliability.", out);
}

function heroMobile(t) {
  const [w, h, left] = [390, 500, 28];
  const head = { font: "display", size: 45, fill: t.ink, track: -0.018 };
  let out = plate(w, h, t);
  out += text("Suraj Patel", left, 52, { font: "serif", size: 23, fill: t.ink });
  out += text("DevOps, cloud and site reliability", left, 77, { size: 16, fill: t.muted });
  ["I like my deploys", "gated, backed up", "and boring."].forEach((s, i) => (out += text(s, left - 2, 152 + i * 49, head)));
  const [x, top, step] = [left + 5, 318, 35];
  out += line(x, top, x, top + 4 * step, t.rule);
  PIPELINE.forEach((label, i) => {
    const y = top + i * step;
    out += i === 0 ? dot(x, y, 4.5, t.canvas, t.ink) : i === 4 ? dot(x, y, 5, t.accent) : line(x - 5, y, x + 5, y, t.ink, 1.25);
    out += text(label, left + 26, y + 4.5, { font: "mono", size: 14, fill: t.muted });
  });
  return svg(w, h, "Suraj Patel. DevOps, cloud and site reliability.", out);
}

// ---- buttons ----
function button(label, primary, t) {
  const size = 16;
  const w = Math.round(widthOf(label, "sans", size)) + 40;
  const body = rect(0.5, 0.5, w - 1, 39, primary ? t.ink : t.canvas, primary ? t.ink : t.rule, 6);
  return svg(w, 40, label, body + text(label, w / 2, 25.5, { size, fill: primary ? t.canvas : t.ink, anchor: "middle" }));
}

// ---- capabilities ----
const CAPABILITIES = [
  {
    title: "Production infra and deploys",
    proof: "Ran two production systems at D-Tech. Rollouts are health-checked and roll back on their own when a check fails.",
    tools: "Docker, Nginx, Linux, GitHub Actions. Also AWS, Terraform, Kubernetes",
  },
  {
    title: "Observability and incident response",
    proof: "Built Aegis: one incident per root cause, a fix that waits for a named approver, then a second look at the signal.",
    tools: "Prometheus, Grafana, Loki",
  },
  {
    title: "Identity and access",
    proof: "IAM Intern at North Star Identity. In Aegis, single sign-on maps a team's OIDC groups onto four roles.",
    tools: "Learning Okta, Saviynt, PingOne, Entra ID",
  },
  {
    title: "AI inference",
    proof: "Aegis can investigate with a local Ollama model, and does the whole job with no model at all.",
    tools: "Ollama. Learning vLLM, KServe, Triton",
  },
];

function capability(item, x, y, max, t, big) {
  let out = text(item.title, x, y, { font: "serif", size: big ? 21.5 : 23, fill: t.ink });
  out += paragraph(item.proof, x, y + 32, max, 23, { size: 16.5, fill: t.muted });
  const size = big ? 13.5 : 12.5;
  return out + paragraph(item.tools, x, y + (big ? 136 : 122), max, 19, { font: "mono", size, fill: t.ink });
}

function capabilities(t) {
  const [w, row] = [880, 220];
  const h = row * 2;
  let out = plate(w, h, t) + line(440, 1, 440, h - 1, t.border) + line(1, row, w - 1, row, t.border);
  CAPABILITIES.forEach((item, i) => (out += capability(item, 32 + (i % 2) * 440, 50 + (i >> 1) * row, 368, t, false)));
  return svg(w, h, "What I do, with proof", out);
}

function capabilitiesMobile(t) {
  const [w, row] = [390, 226];
  let out = plate(w, row * 4, t);
  CAPABILITIES.forEach((item, i) => {
    if (i) out += line(1, i * row, w - 1, i * row, t.border);
    out += capability(item, 28, i * row + 46, 334, t, true);
  });
  return svg(w, row * 4, "What I do, with proof", out);
}

// ---- selected work ----
const label = (s, x, y, t, anchor = "middle") => text(s, x, y, { font: "mono", size: 12, fill: t.muted, anchor });

// Many signals, one incident, a person's approval, then a fix.
function drawAegis(t) {
  let out = "";
  for (let i = 0; i < 7; i++) {
    const y = 34 + i * 14;
    out += dot(48, y, 2.5, t.ink) + path("M54 " + y + "C100 " + y + " 104 76 146 76", t.rule, 1);
  }
  out += path("M164 76H238M262 76H346", t.ink) + dot(155, 76, 9, t.surface, t.ink) + dot(155, 76, 3, t.ink);
  out += path("M250 60L266 76L250 92L234 76Z", t.accent, 1.5, { fill: t.accent });
  out += path("M340 70L346 76L340 82", t.ink) + path("M357 76l5 5l9 -11", t.ink, 1.5);
  return out + label("signals", 48, 152, t) + label("one incident", 155, 152, t) + label("you approve", 250, 152, t) + label("fix", 362, 152, t);
}

// A half-finished send: filled squares are delivered, the accent marks where it resumes.
function drawMailroom(t) {
  const [cols, sent, x0, y0, step] = [18, 44, 48, 40, 17.8];
  let out = "";
  for (let i = 0; i < cols * 3; i++) {
    const [x, y] = [x0 + (i % cols) * step, y0 + Math.floor(i / cols) * 24];
    out += i < sent ? rect(x, y, 11, 11, t.ink, t.ink, 1.5) : i === sent ? rect(x, y, 11, 11, t.accent, t.accent, 1.5) : rect(x, y, 11, 11, "none", t.rule, 1.5);
  }
  const x = x0 + (sent % cols) * step + 5.5;
  out += line(x, y0 + 63, x, 138, t.accent, 1.25);
  return out + label("sent", 48, 152, t, "start") + label("resumes here", x, 152, t) + label("queued", 362, 152, t, "end");
}

// The membership lifecycle, ending in a QR credential.
function drawBcci(t) {
  const stops = [["sign in", 62], ["documents", 144], ["approval", 230]];
  let out = path("M62 76H296", t.rule, 1);
  for (const [name, x] of stops) {
    out += name === "approval" ? dot(x, 76, 6.5, t.accent) : dot(x, 76, 6.5, t.surface, t.ink);
    out += label(name, x, 152, t);
  }
  out += rect(296.5, 38.5, 68, 76, t.canvas, t.ink, 5);
  const rows = ["111010111", "101001101", "111010111", "000110010", "101011010", "010100101", "111010110", "101001011", "111011001"];
  rows.forEach((row, r) => [...row].forEach((bit, c) => bit === "1" && (out += rect(308 + c * 5, 53.5 + r * 5, 5, 5, t.ink))));
  return out + label("QR card", 330.5, 152, t);
}

// A pass is checked, the open command is signed, and the barrier lifts.
function drawSociety(t) {
  let out = rect(40.5, 52.5, 92, 46, t.canvas, t.ink, 5);
  for (let i = 0; i < 6; i++) out += dot(55 + i * 12.6, 75.5, 2.6, t.ink);
  out += path("M133 75.5H252", t.rule, 1, { extra: 'stroke-dasharray="3 5"' }) + path("M246 70l6 5.5l-6 5.5", t.ink);
  out += path("M262 118V66H276V118M352 118V88M250 118H366", t.ink) + path("M269 74L342 32", t.accent, 3.5) + dot(269, 74, 3, t.surface, t.ink);
  return out + label("PIN or QR", 86.5, 152, t) + label("signed, 30 s", 193, 152, t) + label("gate opens", 308, 152, t);
}

const WORK = {
  aegis: { title: "Aegis", note: "public", draw: drawAegis, body: "An SRE copilot. It folds a burst of alerts into one incident and proposes a fix. Nothing runs until a named person approves it." },
  mailroom: { title: "Mailroom", note: "public", draw: drawMailroom, body: "Newsletters from your own mailbox, over your own SMTP. A send that stops halfway picks up where it left off. No tracking pixels." },
  bcci: { title: "BCCI portal", note: "private repo", draw: drawBcci, body: "Membership for the Bharuch chamber of commerce: OTP sign-in, approvals, renewals and event tickets. Built at D-Tech." },
  societyos: { title: "SocietyOS", note: "private repo", draw: drawSociety, body: "Gate access for housing societies. Every pass is verified on the server, spent once and written to an append-only log." },
};

function work({ title, note, draw, body }, t) {
  const [w, h, split] = [410, 324, 176];
  let out = plate(w, h, t) + '<path fill="' + t.surface + '" d="M1 ' + split + "V8.5A7.5 7.5 0 0 1 8.5 1H401.5A7.5 7.5 0 0 1 409 8.5V" + split + 'Z"/>';
  out += line(1, split, w - 1, split, t.border) + draw(t);
  out += text(title, 28, 219, { font: "serif", size: 25, fill: t.ink }) + label(note, w - 28, 218, t, "end");
  // The extra 8 is a transparent gap, so stacked plates do not touch on a phone.
  return svg(w, h + 8, title, out + paragraph(body, 28, 249, 354, 22, { size: 16, fill: t.muted }));
}

// ---- proof ----
const TESTS = { date: "23 Dec 2026", rows: [["Aegis", 1362, "1,362"], ["BCCI portal", 675, "675+"], ["Mailroom", 367, "367"]] };

function tests(t, mobile) {
  const [w, left, top] = mobile ? [390, 28, 128] : [880, 32, 102];
  const step = mobile ? 58 : 40;
  const x0 = mobile ? left : 160;
  const room = w - left - x0 - (mobile ? 58 : 64);
  const h = top + step * 3 + (mobile ? 0 : 4);
  let out = plate(w, h, t) + text("Automated tests gating CI", left, 48, { font: "serif", size: 23, fill: t.ink });
  const as = { size: 15, fill: t.muted };
  out += mobile ? text("As of " + TESTS.date, left, 72, as) : text("As of " + TESTS.date, w - left, 47, { ...as, anchor: "end" });
  TESTS.rows.forEach(([name, count, shown], i) => {
    const y = top + i * step;
    const end = x0 + (count / TESTS.rows[0][1]) * room;
    out += mobile ? text(name, left, y - 12, { size: 16.5, fill: t.ink }) : text(name, left, y + 5.5, { size: 16.5, fill: t.ink });
    out += '<path fill="' + t.accent + '" d="M' + x0 + " " + (y - 5) + "H" + (end - 4) + "a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4H" + x0 + 'Z"/>';
    out += text(shown, end + 12, y + 5, { font: "mono", size: 14, fill: t.ink });
  });
  if (!mobile) out += line(x0, top - 16, x0, top + step * 2 + 16, t.rule);
  return svg(w, h, "Automated tests gating CI", out);
}

// ---- write ----
const art = {};
for (const [mode, t] of Object.entries(THEMES)) {
  const suffix = mode === "dark" ? "-dark" : "";
  art["hero" + suffix] = hero(t);
  art["hero-mobile" + suffix] = heroMobile(t);
  art["capabilities" + suffix] = capabilities(t);
  art["capabilities-mobile" + suffix] = capabilitiesMobile(t);
  art["tests" + suffix] = tests(t, false);
  art["tests-mobile" + suffix] = tests(t, true);
  for (const [name, item] of Object.entries(WORK)) art["work-" + name + suffix] = work(item, t);
  art["button-portfolio-" + mode] = button("Portfolio", true, t);
  art["button-resume-" + mode] = button("Résumé", false, t);
}
await Promise.all(Object.entries(art).map(([name, body]) => writeFile(new URL(name + ".svg", ASSETS), body)));
console.log("Wrote " + Object.keys(art).length + " files");
